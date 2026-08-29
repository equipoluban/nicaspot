const functions = require('firebase-functions');
const admin = require('firebase-admin');

// Inicializa Firebase Admin solo si no está inicializado
if (!admin.apps.length) {
  admin.initializeApp();
}

// Importa las funciones existentes
const { generateSitemap } = require('./sitemapGenerator');
const { onCatalogUpdate, forceReindexCatalog } = require('./catalogTriggers');

// Función SSR para catálogos
exports.ssr = functions.https.onRequest(async (req, res) => {
  // Configurar CORS
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  // Manejar preflight OPTIONS
  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  try {
    const path = req.path;
    
    // Extraer catalogId de la URL (formato: /catalogs/abc123)
    const pathParts = path.split('/').filter(part => part);
    const catalogIndex = pathParts.indexOf('catalogs');
    
    if (catalogIndex !== -1 && pathParts[catalogIndex + 1]) {
      const catalogId = pathParts[catalogIndex + 1];
      await renderCatalogPage(req, res, catalogId);
    } else {
      // Si no es una ruta de catálogo, servir la SPA normal
      serveSPA(res);
    }
  } catch (error) {
    console.error('Error en SSR:', error);
    serveSPA(res); // Fallback a SPA
  }
});

async function renderCatalogPage(req, res, catalogId) {
  try {
    // Obtener datos del catálogo desde Firestore
    const catalogDoc = await admin.firestore().collection('Catalogs').doc(catalogId).get();
    
    if (!catalogDoc.exists) {
      console.log(`Catálogo ${catalogId} no encontrado`);
      serveSPA(res);
      return;
    }

    const catalogData = catalogDoc.data();
    
    // Verificar si el catálogo es público (si tienes ese campo)
    if (catalogData.isPublic === false) {
      serveSPA(res);
      return;
    }

    // Meta tags dinámicos
    const metaTags = {
      title: catalogData.title || 'Catálogo',
      description: catalogData.description || 'Descubre este catálogo increíble',
      image: catalogData.coverImageUrl || 'https://www.catalogosnicaspot.com/default-og-image.jpg',
      url: `https://www.catalogosnicaspot.com/catalogs/${catalogId}`,
      logo: catalogData.logoUrl || 'https://www.catalogosnicaspot.com/logo.png'
    };

    // Generar HTML con meta tags para SEO
    const html = generateHTML(metaTags, catalogId);
    
    res.set('Content-Type', 'text/html');
    res.set('Cache-Control', 'public, max-age=300, s-maxage=600'); // Cache de 5-10 minutos
    res.status(200).send(html);
    
  } catch (error) {
    console.error('Error renderizando catálogo:', error);
    serveSPA(res);
  }
}

function generateHTML(meta, catalogId) {
  return `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    
    <!-- Meta Tags Dinámicos -->
    <title>${escapeHtml(meta.title)}</title>
    <meta name="description" content="${escapeHtml(meta.description)}">
    
    <!-- Open Graph -->
    <meta property="og:title" content="${escapeHtml(meta.title)}">
    <meta property="og:description" content="${escapeHtml(meta.description)}">
    <meta property="og:image" content="${meta.image}">
    <meta property="og:url" content="${meta.url}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Catalogos Nica Spot">
    <meta property="og:locale" content="es_ES">
    
    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(meta.title)}">
    <meta name="twitter:description" content="${escapeHtml(meta.description)}">
    <meta name="twitter:image" content="${meta.image}">
    
    <!-- Favicon -->
    <link rel="icon" href="${meta.logo}">
    <link rel="apple-touch-icon" href="${meta.logo}">
    
    <!-- Redirección a la SPA -->
    <script>
        window.location.href = "https://www.catalogosnicaspot.com/#/catalogs/${catalogId}";
    </script>
</head>
<body>
    <noscript>
        <div style="text-align: center; padding: 50px; font-family: Arial, sans-serif;">
            <h1>${escapeHtml(meta.title)}</h1>
            <p>${escapeHtml(meta.description)}</p>
            <p><a href="https://www.catalogosnicaspot.com/#/catalogs/${catalogId}">Ver catálogo completo</a></p>
        </div>
    </noscript>
</body>
</html>
  `;
}

function serveSPA(res) {
  const spaHtml = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Catalogos Nica Spot</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="refresh" content="0;url=https://www.catalogosnicaspot.com/">
</head>
<body>
    <script>
        window.location.href = "https://www.catalogosnicaspot.com/";
    </script>
</body>
</html>
  `;
  
  res.set('Content-Type', 'text/html');
  res.send(spaHtml);
}

// Función para escapar HTML (seguridad)
function escapeHtml(unsafe) {
  if (!unsafe) return '';
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Exporta las funciones existentes (mantén estas líneas)
exports.sitemap = functions.https.onRequest(generateSitemap);
exports.onCatalogUpdate = onCatalogUpdate;
exports.forceReindexCatalog = forceReindexCatalog;
exports.notifyGoogle = functions.https.onRequest(async (req, res) => {
  // ... (mantén tu código existente de notifyGoogle)
});