const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');
const compression = require('compression');
const cookieParser = require('cookie-parser');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { apiLimiter, publicLimiter, authLimiter, uploadLimiter } = require('./middleware/rateLimiter');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Compartir io con los controladores a través de req
app.use((req, res, next) => {
    req.io = io;
    next();
});

const PORT = process.env.PORT || 5000;

// ─── Middleware Global ─────────────────────────────────────────────────────────

// Gzip compression - reduces payload by 60-80%
app.use(compression({
    level: 6,           // Balance between speed and compression ratio
    threshold: 1024,    // Only compress responses > 1KB
}));

app.use(cookieParser());
app.use(cors({
    origin: true,
    credentials: true
}));

// Reducimos el límite de JSON - 50mb era excesivo (las imágenes van a Firebase)
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// ─── Static Files con Cache-Control óptimo ────────────────────────────────────
// Vite genera hashes en nombres de assets (app.a1b2c3.js) — se pueden cachear 1 año
const staticOptions = {
    maxAge: '1y',               // 1 year for versioned assets
    etag: true,
    lastModified: true,
    setHeaders: (res, filePath) => {
        // index.html must NEVER be cached so app updates reach users immediately
        if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
        } else {
            // JS, CSS, images with content-hash: cache for 1 year
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
    }
};

app.use('/uploads', express.static(path.join(__dirname, 'uploads'), { maxAge: '7d' }));
app.use(express.static(path.join(__dirname, 'dist'), staticOptions));
app.use(express.static(path.join(__dirname, '../dist'), staticOptions));

// ─── Importar rutas ───────────────────────────────────────────────────────────
require('./cron'); // Iniciar cron jobs

const authRoutes          = require('./routes/auth.routes');
const usersRoutes         = require('./routes/users.routes');
const productsRoutes      = require('./routes/products.routes');
const categoriesRoutes    = require('./routes/categories.routes');
const catalogsRoutes      = require('./routes/catalogs.routes');
const palettesRoutes      = require('./routes/palettes.routes');
const mediaRoutes         = require('./routes/media.routes');
const themesRoutes        = require('./routes/themes.routes');
const publicRoutes        = require('./routes/public.routes');
const notificationsRoutes = require('./routes/notifications.routes');
const ordersRoutes        = require('./routes/orders.routes');
const settingsRoutes      = require('./routes/settings.routes');
const paypalRoutes        = require('./routes/paypal.routes');
const superadminRoutes    = require('./routes/superadmin.routes');
const invoicesRoutes      = require('./routes/invoices.routes');
const htmlTemplatesRoutes = require('./routes/html_templates.routes');
const paymentMethodsRoutes= require('./routes/payment_methods.routes');
const domainsRoutes       = require('./routes/domains.routes');
const blogRoutes          = require('./routes/blog.routes');
const seoController       = require('./controllers/seo.controller');

// ─── Robots.txt y Sitemap Global para Google / Search Engines ─────────────
app.get('/robots.txt', (req, res) => {
    res.type('text/plain');
    res.send(`User-agent: *\nAllow: /\nDisallow: /api/superadmin/\nDisallow: /api/auth/\nSitemap: https://nicaspotni.com/sitemap.xml`);
});
app.get('/sitemap.xml', seoController.getGlobalSitemap);

// ─── Rutas con Rate Limiting ──────────────────────────────────────────────────

// Auth: strict rate limiting to prevent brute-force
app.use('/api/auth', authLimiter, authRoutes);

// Public catalog pages: higher limit (end-customers visiting storefronts)
app.use('/api/public', publicLimiter, publicRoutes);

// Public blog pages
app.use('/api/blog', publicLimiter, blogRoutes);

// Media uploads: dedicated upload limiter
app.use('/api/media', uploadLimiter, mediaRoutes);


// All other authenticated API routes
app.use('/api/users',           apiLimiter, usersRoutes);
app.use('/api/products',        apiLimiter, productsRoutes);
app.use('/api/categories',      apiLimiter, categoriesRoutes);
app.use('/api/catalogs',        apiLimiter, catalogsRoutes);
app.use('/api/palettes',        apiLimiter, palettesRoutes);
app.use('/api/themes',          apiLimiter, themesRoutes);
app.use('/api/notifications',   apiLimiter, notificationsRoutes);
app.use('/api/orders',          apiLimiter, ordersRoutes);
app.use('/api/settings',        apiLimiter, settingsRoutes);
app.use('/api/paypal',          apiLimiter, paypalRoutes);
app.use('/api/superadmin',      apiLimiter, superadminRoutes);
app.use('/api/invoices',        apiLimiter, invoicesRoutes);
app.use('/api/html-templates',  apiLimiter, htmlTemplatesRoutes);
app.use('/api/payment-methods', apiLimiter, paymentMethodsRoutes);
app.use('/api/domains',         apiLimiter, domainsRoutes);

// ─── SPA Fallback ─────────────────────────────────────────────────────────────
app.use((req, res) => {
    const fs = require('fs');
    const distLocal = path.join(__dirname, 'dist', 'index.html');
    const distParent = path.join(__dirname, '../dist', 'index.html');

    // Never cache index.html
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');

    if (fs.existsSync(distLocal)) {
        res.sendFile(distLocal);
    } else if (fs.existsSync(distParent)) {
        res.sendFile(distParent);
    } else {
        res.status(404).json({ message: 'Ruta no encontrada' });
    }
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
// Must be LAST middleware - catches any unhandled errors
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err.stack || err.message);

    // Insert into DB without awaiting to not block response
    try {
        const pool = require('./config/db');
        let user_id = null;
        if (req.user && req.user.user_id) {
            user_id = req.user.user_id;
        }
        
        pool.execute(
            "INSERT INTO error_logs (user_id, error_message, stack_trace, source, url) VALUES (?, ?, ?, 'backend', ?)",
            [user_id, err.message || 'Unknown server error', err.stack || null, req.originalUrl || null]
        ).catch(dbErr => console.error("Error logging to db:", dbErr));
    } catch (logErr) {}

    // Don't leak stack traces in production
    const isDev = process.env.NODE_ENV === 'development';
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Error interno del servidor.',
        ...(isDev && { stack: err.stack }),
        data: null
    });
});

// ─── Socket.io ────────────────────────────────────────────────────────────────
io.on('connection', (socket) => {
    socket.on('join_catalog', (catalogId) => {
        socket.join(`catalog_${catalogId}`);
    });

    socket.on('sync_layout', (data) => {
        const { catalogId, layoutData, clientId } = data;
        socket.to(`catalog_${catalogId}`).emit('sync_layout', { layoutData, clientId });
    });

    socket.on('disconnect', () => {});
});

// ─── Start Server & Background Workers ─────────────────────────────────────────
const { isRedisAvailable } = require('./config/redis');
const { startEmailWorker } = require('./services/queue.service');

server.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(`🚀 Servidor NicaSpot Backend corriendo en puerto ${PORT}`);
    console.log(`   ⚡ Compresión Gzip: activa`);
    console.log(`   🛡️  Rate Limiting Distribuido: activo`);
    console.log(`   💾 Caché Híbrida (Redis + Memoria): activa`);
    console.log(`======================================================\n`);

    // Iniciar el worker de procesamiento asíncrono de correos
    startEmailWorker();

    // Iniciar el planificador de tareas automáticas (Cron Diario)
    require('./cron');
});
