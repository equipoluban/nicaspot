const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const bcrypt = require('bcrypt');
const { verifyToken } = require('../middleware/auth.middleware');
const { queueEmail } = require('../services/queue.service');
const { invalidateByPrefix } = require('../config/cache');

// Middleware para verificar que sea superadmin.
// El rol `auditor` obtiene acceso de SOLO LECTURA (métodos GET/HEAD) a todo el panel.
const verifySuperAdmin = async (req, res, next) => {
    try {
        const userId = req.user.user_id;
        const [users] = await pool.execute('SELECT role FROM users WHERE id = ?', [userId]);
        const role = users.length ? users[0].role : null;

        if (role === 'superadmin' || role === 'admin') {
            return next();
        }

        if (role === 'auditor' && (req.method === 'GET' || req.method === 'HEAD')) {
            return next();
        }

        if (role === 'auditor') {
            return res.status(403).json({ success: false, message: 'El rol Auditor tiene acceso de solo lectura. No puede modificar datos.' });
        }

        return res.status(403).json({ success: false, message: 'Acceso denegado. Se requiere nivel de superadmin.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error de servidor' });
    }
};

// Obtener todos los negocios (usuarios, conteo de catálogos y sus planes)
router.get('/tenants', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        const [users] = await pool.execute(`
            SELECT 
                u.id, 
                u.name, 
                u.email, 
                u.phone, 
                u.role, 
                u.status, 
                u.plan_id, 
                u.subscription_status, 
                u.subscription_expires_at, 
                u.billing_cycle, 
                COALESCE(u.auth_provider, 'email') as auth_provider, 
                u.paypal_subscription_id, 
                u.created_at,
                COUNT(c.id) AS catalogs_count
            FROM users u
            LEFT JOIN catalogs c ON c.user_id = u.id
            GROUP BY u.id
            ORDER BY u.created_at DESC
        `);
        res.json({ success: true, data: users });
    } catch (error) {
        console.error('Error obteniendo tenants:', error);
        res.status(500).json({ success: false, message: 'Error obteniendo tenants' });
    }
});

// Crear nuevo negocio / cliente manualmente
router.post('/tenants', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        let { name, email, password, phone, plan_id, duration_years } = req.body;
        if (email) email = email.trim();
        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'Nombre, email y contraseña son obligatorios.' });
        }

        const [existing] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(409).json({ success: false, message: 'El correo ya está registrado.' });
        }

        const hash = await bcrypt.hash(password, 10);
        const selectedPlan = plan_id || 'free';
        const isPaid = selectedPlan !== 'free';
        const years = parseInt(duration_years) || 1;

        if (isPaid && years < 1) {
            return res.status(400).json({ success: false, message: 'La duración mínima para planes de pago es de 1 año.' });
        }

        let insertSql = '';
        let insertParams = [];

        if (isPaid) {
            insertSql = `
                INSERT INTO users (name, email, password_hash, phone, role, status, plan_id, subscription_status, billing_cycle, subscription_expires_at, auth_provider)
                VALUES (?, ?, ?, ?, 'user', 'active', ?, 'active', ?, DATE_ADD(NOW(), INTERVAL ? YEAR), 'email')
            `;
            insertParams = [name, email, hash, phone || null, selectedPlan, `${years}_year`, years];
        } else {
            insertSql = `
                INSERT INTO users (name, email, password_hash, phone, role, status, plan_id, subscription_status, billing_cycle, auth_provider)
                VALUES (?, ?, ?, ?, 'user', 'active', 'free', 'active', 'free', 'email')
            `;
            insertParams = [name, email, hash, phone || null];
        }

        const [result] = await pool.execute(insertSql, insertParams);

        // Encolar correo de notificación con credenciales para el cliente
        queueEmail('EMAIL_ADMIN_TENANT', {
            name,
            email,
            password,
            planId: selectedPlan,
            durationYears: isPaid ? years : null
        }).catch(err => console.warn('[Superadmin] Error encolando correo de tenant:', err.message));

        res.status(201).json({
            success: true,
            message: 'Negocio creado exitosamente.',
            data: { id: result.insertId, name, email, plan_id: selectedPlan }
        });
    } catch (error) {
        console.error('Error creando tenant:', error);
        res.status(500).json({ success: false, message: 'Error al crear negocio: ' + error.message });
    }
});

// Actualizar suscripción manualmente (Transferencia / Efectivo) - Mínimo 1 año
router.post('/tenants/:id/subscription', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        const tenantId = req.params.id;
        const { plan_id, duration_years, status } = req.body;

        if (!plan_id) {
            return res.status(400).json({ success: false, message: 'El plan es obligatorio.' });
        }

        if (plan_id === 'free') {
            await pool.execute(
                "UPDATE users SET plan_id = 'free', subscription_status = 'active', billing_cycle = 'free', subscription_expires_at = NULL WHERE id = ?",
                [tenantId]
            );
            return res.json({ success: true, message: 'Plan actualizado a FREE exitosamente.' });
        }

        const years = parseInt(duration_years);
        if (!years || years < 1) {
            return res.status(400).json({ 
                success: false, 
                message: 'La activación manual solo se permite por periodos de 1 año en adelante (mínimo 1 año).' 
            });
        }

        // Si ya tiene una fecha de expiración vigente en el futuro, sumamos los años a partir de esa fecha.
        // Si no, sumamos desde NOW().
        await pool.execute(`
            UPDATE users 
            SET plan_id = ?, 
                subscription_status = ?, 
                billing_cycle = ?, 
                subscription_expires_at = CASE 
                    WHEN subscription_expires_at IS NOT NULL AND subscription_expires_at > NOW() 
                    THEN DATE_ADD(subscription_expires_at, INTERVAL ? YEAR)
                    ELSE DATE_ADD(NOW(), INTERVAL ? YEAR)
                END 
            WHERE id = ?
        `, [plan_id, status || 'active', `${years}_year`, years, years, tenantId]);

        const [updatedUser] = await pool.execute(
            'SELECT id, name, email, plan_id, subscription_status, subscription_expires_at, billing_cycle FROM users WHERE id = ?',
            [tenantId]
        );

        if (updatedUser.length > 0) {
            const user = updatedUser[0];
            // Encolar correo de confirmación de suscripción manual
            queueEmail('EMAIL_MANUAL_SUBSCRIPTION', {
                name: user.name,
                email: user.email,
                planId: user.plan_id,
                durationYears: years,
                expiresAt: user.subscription_expires_at
            }).catch(err => console.warn('[Superadmin] Error encolando correo de suscripción:', err.message));
        }

        res.json({ 
            success: true, 
            message: `Suscripción activada por ${years} año(s) correctamente.`,
            data: updatedUser[0]
        });
    } catch (error) {
        console.error('Error actualizando suscripción:', error);
        res.status(500).json({ success: false, message: 'Error actualizando suscripción: ' + error.message });
    }
});

// Resetear contraseña de un cliente (Bloqueado para cuentas Google)
router.post('/tenants/:id/reset-password', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        const tenantId = req.params.id;
        const { new_password } = req.body;

        if (!new_password || new_password.trim().length < 6) {
            return res.status(400).json({ success: false, message: 'La nueva contraseña debe tener al menos 6 caracteres.' });
        }

        const [users] = await pool.execute('SELECT id, name, email, auth_provider FROM users WHERE id = ?', [tenantId]);
        if (!users.length) {
            return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        }

        const user = users[0];
        if (user.auth_provider === 'google') {
            return res.status(400).json({ 
                success: false, 
                message: 'No se puede resetear la contraseña de una cuenta vinculada a Google. El usuario debe iniciar sesión directamente con su cuenta Google.' 
            });
        }

        const hash = await bcrypt.hash(new_password.trim(), 10);
        await pool.execute('UPDATE users SET password_hash = ? WHERE id = ?', [hash, tenantId]);

        res.json({ success: true, message: `Contraseña actualizada correctamente para ${user.name} (${user.email}).` });
    } catch (error) {
        console.error('Error reseteando contraseña:', error);
        res.status(500).json({ success: false, message: 'Error al resetear contraseña: ' + error.message });
    }
});

// Suspender o reactivar cuenta de un cliente
router.post('/tenants/:id/toggle-status', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        const tenantId = req.params.id;
        const [users] = await pool.execute('SELECT id, name, status FROM users WHERE id = ?', [tenantId]);
        if (!users.length) {
            return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        }

        const newStatus = users[0].status === 'active' ? 'suspended' : 'active';
        await pool.execute('UPDATE users SET status = ? WHERE id = ?', [newStatus, tenantId]);

        res.json({ 
            success: true, 
            message: `Cuenta de ${users[0].name} marcada como ${newStatus === 'active' ? 'Activa' : 'Suspendida'}.`,
            status: newStatus 
        });
    } catch (error) {
        console.error('Error cambiando estado de cuenta:', error);
        res.status(500).json({ success: false, message: 'Error al cambiar estado: ' + error.message });
    }
});

// Obtener todos los catálogos pertenecientes a un cliente específico
router.get('/tenants/:id/catalogs', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        const tenantId = req.params.id;
        const [catalogs] = await pool.execute(`
            SELECT 
                c.id, 
                c.uuid, 
                c.name, 
                c.slug, 
                c.subdomain, 
                c.custom_domain, 
                c.cover_image_url, 
                c.logo_url, 
                c.status, 
                c.review_status, 
                c.review_comments, 
                c.views, 
                c.created_at, 
                c.published_at
            FROM catalogs c
            WHERE c.user_id = ?
            ORDER BY c.created_at DESC
        `, [tenantId]);

        res.json({ success: true, data: catalogs });
    } catch (error) {
        console.error('Error obteniendo catálogos del tenant:', error);
        res.status(500).json({ success: false, message: 'Error obteniendo catálogos: ' + error.message });
    }
});

// --- RUTAS DE REVISIÓN DE CATÁLOGOS ---

// Listar solicitudes de revisión de catálogos
router.get('/catalogs-reviews', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        const { status } = req.query;
        let query = `
            SELECT 
                c.id, 
                c.uuid, 
                c.name, 
                c.slug, 
                c.subdomain, 
                c.custom_domain, 
                c.logo_url,
                c.cover_image_url,
                c.status, 
                c.review_status, 
                c.review_comments, 
                c.created_at,
                c.updated_at,
                u.name as user_name, 
                u.email as user_email
            FROM catalogs c
            JOIN users u ON c.user_id = u.id
        `;
        let params = [];

        if (status && status !== 'all') {
            query += " WHERE c.review_status = ?";
            params.push(status);
        } else {
            query += " WHERE c.review_status IN ('pending_review', 'needs_correction', 'rejected', 'approved')";
        }

        query += " ORDER BY c.created_at DESC";

        const [catalogs] = await pool.execute(query, params);
        res.json({ success: true, data: catalogs });
    } catch (error) {
        console.error('Error obteniendo revisiones:', error);
        res.status(500).json({ success: false, message: 'Error obteniendo revisiones' });
    }
});

// Aprobar un catálogo
router.post('/catalogs-reviews/:id/approve', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        const catalogId = req.params.id;
        await pool.execute(
            "UPDATE catalogs SET review_status = 'approved', status = 'published', published_at = CURRENT_TIMESTAMP, review_comments = NULL WHERE id = ?",
            [catalogId]
        );

        invalidateByPrefix('public_catalog');
        invalidateByPrefix('resolve_domain');
        invalidateByPrefix('public_products');

        res.json({ success: true, message: 'Catálogo aprobado y publicado exitosamente.' });
    } catch (error) {
        console.error('Error al aprobar catálogo:', error);
        res.status(500).json({ success: false, message: 'Error al aprobar catálogo' });
    }
});

// Solicitar correcciones
router.post('/catalogs-reviews/:id/correction', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        const catalogId = req.params.id;
        const { comments } = req.body;
        await pool.execute(
            "UPDATE catalogs SET review_status = 'needs_correction', status = 'draft', review_comments = ? WHERE id = ?",
            [comments || 'Se requieren correcciones para aprobar el catálogo.', catalogId]
        );

        invalidateByPrefix('public_catalog');
        invalidateByPrefix('resolve_domain');
        invalidateByPrefix('public_products');

        res.json({ success: true, message: 'Solicitud de corrección enviada al cliente.' });
    } catch (error) {
        console.error('Error al solicitar corrección:', error);
        res.status(500).json({ success: false, message: 'Error al solicitar corrección' });
    }
});

// Rechazar un catálogo
router.post('/catalogs-reviews/:id/reject', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        const catalogId = req.params.id;
        const { comments } = req.body;
        await pool.execute(
            "UPDATE catalogs SET review_status = 'rejected', status = 'draft', review_comments = ? WHERE id = ?",
            [comments || 'El catálogo no cumple con las políticas y ha sido rechazado.', catalogId]
        );

        invalidateByPrefix('public_catalog');
        invalidateByPrefix('resolve_domain');
        invalidateByPrefix('public_products');

        res.json({ success: true, message: 'Catálogo rechazado permanentemente.' });
    } catch (error) {
        console.error('Error al rechazar catálogo:', error);
        res.status(500).json({ success: false, message: 'Error al rechazar catálogo' });
    }
});

// Obtener logs de errores
router.get('/errors', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        const [errors] = await pool.execute(`
            SELECT e.*, u.name as user_name, u.email as user_email
            FROM error_logs e
            LEFT JOIN users u ON e.user_id = u.id
            ORDER BY e.created_at DESC
            LIMIT 100
        `);
        res.json({ success: true, data: errors });
    } catch (error) {
        console.error('Error obteniendo logs de error:', error);
        res.status(500).json({ success: false, message: 'Error obteniendo logs de error' });
    }
});

// ==========================================
// CONFIGURACIÓN DE MÉTODOS DE PAGO (PLATAFORMA)
// ==========================================

// Obtener configuraciones de pago y facturación
router.get('/payment-settings', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        const [settings] = await pool.execute(`
            SELECT setting_key, setting_value 
            FROM platform_settings 
            WHERE setting_key IN (
                'paypal_client_id', 
                'paypal_secret_key', 
                'paypal_mode',
                'paypal_plan_pro_monthly',
                'paypal_plan_pro_annual',
                'paypal_plan_enterprise_monthly',
                'paypal_plan_enterprise_annual',
                'invoice_issuer_name',
                'invoice_issuer_ruc',
                'invoice_issuer_email',
                'invoice_issuer_web',
                'invoice_support_email'
            )
        `);

        const data = {
            paypal_client_id: '',
            paypal_secret_key: '',
            paypal_mode: 'sandbox',
            paypal_plan_pro_monthly: '',
            paypal_plan_pro_annual: '',
            paypal_plan_enterprise_monthly: '',
            paypal_plan_enterprise_annual: '',
            invoice_issuer_name: '',
            invoice_issuer_ruc: '',
            invoice_issuer_email: '',
            invoice_issuer_web: '',
            invoice_support_email: ''
        };

        settings.forEach(row => {
            data[row.setting_key] = row.setting_value;
        });

        // Ofuscar secret por seguridad si ya existe y se está enviando al frontend
        if (data.paypal_secret_key && data.paypal_secret_key.length > 8) {
            data.paypal_secret_key_masked = '********' + data.paypal_secret_key.slice(-4);
            delete data.paypal_secret_key;
        }

        res.json({ success: true, data });
    } catch (error) {
        console.error('Error obteniendo configuraciones de pago:', error);
        res.status(500).json({ success: false, message: 'Error obteniendo configuraciones' });
    }
});

// Guardar/Actualizar configuraciones de pago y facturación
router.post('/payment-settings', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        const { 
            paypal_client_id, 
            paypal_secret_key, 
            paypal_mode,
            paypal_plan_pro_monthly,
            paypal_plan_pro_annual,
            paypal_plan_enterprise_monthly,
            paypal_plan_enterprise_annual,
            invoice_issuer_name,
            invoice_issuer_ruc,
            invoice_issuer_email,
            invoice_issuer_web,
            invoice_support_email
        } = req.body;

        const keysToUpdate = {
            paypal_client_id: paypal_client_id ?? '',
            paypal_mode: paypal_mode || 'sandbox',
            paypal_plan_pro_monthly: paypal_plan_pro_monthly ?? '',
            paypal_plan_pro_annual: paypal_plan_pro_annual ?? '',
            paypal_plan_enterprise_monthly: paypal_plan_enterprise_monthly ?? '',
            paypal_plan_enterprise_annual: paypal_plan_enterprise_annual ?? '',
            invoice_issuer_name: invoice_issuer_name ?? '',
            invoice_issuer_ruc: invoice_issuer_ruc ?? '',
            invoice_issuer_email: invoice_issuer_email ?? '',
            invoice_issuer_web: invoice_issuer_web ?? '',
            invoice_support_email: invoice_support_email ?? ''
        };

        for (const [key, val] of Object.entries(keysToUpdate)) {
            const cleanVal = val === null || val === undefined ? '' : String(val).trim();
            await pool.execute(
                `INSERT INTO platform_settings (setting_key, setting_value) 
                 VALUES (?, ?) 
                 ON DUPLICATE KEY UPDATE setting_value = ?`,
                [key, cleanVal, cleanVal]
            );
        }

        // Actualizar Secret Key solo si se proporcionó uno nuevo (y no es el enmascarado ni vacío)
        if (paypal_secret_key && !paypal_secret_key.startsWith('********') && paypal_secret_key.trim().length > 0) {
            const cleanSecret = String(paypal_secret_key).trim();
            await pool.execute(
                `INSERT INTO platform_settings (setting_key, setting_value) 
                 VALUES ('paypal_secret_key', ?) 
                 ON DUPLICATE KEY UPDATE setting_value = ?`,
                [cleanSecret, cleanSecret]
            );
        }

        res.json({ success: true, message: 'Configuraciones de pago y planes actualizadas correctamente' });
    } catch (error) {
        console.error('Error guardando configuraciones de pago:', error);
        res.status(500).json({ success: false, message: 'Error guardando configuraciones: ' + error.message });
    }
});

// ─── BLOG MANAGEMENT ──────────────────────────────────────────────────────────

// --- Categories ---
router.get('/blog-categories', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM blog_categories ORDER BY name ASC');
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error fetching categories' });
    }
});

router.post('/blog-categories', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        const { name, slug } = req.body;
        if (!name || !slug) return res.status(400).json({ success: false, message: 'Nombre y slug son obligatorios' });
        const [result] = await pool.execute('INSERT INTO blog_categories (name, slug) VALUES (?, ?)', [name, slug]);
        res.json({ success: true, message: 'Categoría creada', id: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error creando categoría (quizás el slug ya existe)' });
    }
});

router.put('/blog-categories/:id', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        const { name, slug } = req.body;
        await pool.execute('UPDATE blog_categories SET name = ?, slug = ? WHERE id = ?', [name, slug, req.params.id]);
        res.json({ success: true, message: 'Categoría actualizada' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error actualizando categoría' });
    }
});

router.delete('/blog-categories/:id', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        await pool.execute('DELETE FROM blog_categories WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Categoría eliminada' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error eliminando categoría' });
    }
});

// --- Posts ---
router.get('/blog-posts', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT p.*, c.name as category_name 
            FROM blog_posts p 
            LEFT JOIN blog_categories c ON p.category_id = c.id 
            ORDER BY p.created_at DESC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error fetching posts' });
    }
});

router.post('/blog-posts', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        const { title, slug, excerpt, content, cover_image, category_id, is_published } = req.body;
        if (!title || !slug) return res.status(400).json({ success: false, message: 'Título y slug son obligatorios' });
        
        const [result] = await pool.execute(
            'INSERT INTO blog_posts (title, slug, excerpt, content, cover_image, category_id, is_published) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [title, slug, excerpt || null, content || null, cover_image || null, category_id || null, is_published ? 1 : 0]
        );
        res.json({ success: true, message: 'Post creado', id: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error creando post (quizás el slug ya existe)' });
    }
});

router.put('/blog-posts/:id', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        const { title, slug, excerpt, content, cover_image, category_id, is_published } = req.body;
        await pool.execute(
            'UPDATE blog_posts SET title=?, slug=?, excerpt=?, content=?, cover_image=?, category_id=?, is_published=? WHERE id=?',
            [title, slug, excerpt || null, content || null, cover_image || null, category_id || null, is_published ? 1 : 0, req.params.id]
        );
        res.json({ success: true, message: 'Post actualizado' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error actualizando post' });
    }
});

router.delete('/blog-posts/:id', verifyToken, verifySuperAdmin, async (req, res) => {
    try {
        await pool.execute('DELETE FROM blog_posts WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Post eliminado' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error eliminando post' });
    }
});

module.exports = router;
