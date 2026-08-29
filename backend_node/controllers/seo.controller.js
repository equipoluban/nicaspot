const pool = require('../config/db');
const { invalidateByPrefix } = require('../config/cache');

// Helper to determine the canonical indexable URL
const getCanonicalUrl = (catalog) => {
    if (catalog.custom_domain && catalog.custom_domain.trim()) {
        const cleanDomain = catalog.custom_domain.trim().replace(/^https?:\/\//, '');
        return `https://${cleanDomain}`;
    }
    if (catalog.subdomain && catalog.subdomain.trim()) {
        return `https://${catalog.subdomain.trim()}.nicaspotni.com`;
    }
    if (catalog.slug && catalog.slug.trim()) {
        return `https://nicaspotni.com/catalogo/${catalog.slug.trim()}`;
    }
    return `https://nicaspotni.com/catalogs/${catalog.id}`;
};

// GET /api/catalogs/:id/seo
exports.getSeo = async (req, res) => {
    try {
        const catalogId = req.params.id;
        const [rows] = await pool.execute(
            "SELECT id, user_id, name, description, cover_image_url, logo_url, subdomain, custom_domain, slug, status, seo_title, seo_description, seo_keywords, seo_image_url, seo_status, seo_requested_at, seo_indexed_at FROM catalogs WHERE id = ? AND user_id = ?",
            [catalogId, req.user.user_id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: "Catálogo no encontrado." });
        }

        const catalog = rows[0];
        const isCustomDomainActive = Boolean(catalog.custom_domain && catalog.custom_domain.trim().length > 0);
        const canonicalUrl = getCanonicalUrl(catalog);

        const seoData = {
            catalog_id: catalog.id,
            name: catalog.name,
            subdomain: catalog.subdomain,
            custom_domain: catalog.custom_domain,
            is_custom_domain_active: isCustomDomainActive,
            canonical_url: canonicalUrl,
            // Pre-fill with catalog data if SEO fields are empty
            seo_title: catalog.seo_title || catalog.name || '',
            seo_description: catalog.seo_description || catalog.description || '',
            seo_keywords: catalog.seo_keywords || '',
            seo_image_url: catalog.seo_image_url || catalog.cover_image_url || '',
            logo_url: catalog.logo_url || '',
            cover_image_url: catalog.cover_image_url || '',
            seo_status: catalog.seo_status || 'not_requested',
            seo_requested_at: catalog.seo_requested_at,
            seo_indexed_at: catalog.seo_indexed_at,
            estimated_days: "2 a 5 días hábiles"
        };

        res.status(200).json({ success: true, data: seoData });
    } catch (error) {
        console.error("Error en getSeo:", error);
        res.status(500).json({ success: false, message: "Error al obtener configuración SEO." });
    }
};

// PUT /api/catalogs/:id/seo
exports.updateSeo = async (req, res) => {
    try {
        const catalogId = req.params.id;
        const { seo_title, seo_description, seo_keywords, seo_image_url } = req.body;

        const [rows] = await pool.execute(
            "SELECT id FROM catalogs WHERE id = ? AND user_id = ?",
            [catalogId, req.user.user_id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: "Catálogo no encontrado." });
        }

        await pool.execute(
            "UPDATE catalogs SET seo_title = ?, seo_description = ?, seo_keywords = ?, seo_image_url = ? WHERE id = ? AND user_id = ?",
            [seo_title || null, seo_description || null, seo_keywords || null, seo_image_url || null, catalogId, req.user.user_id]
        );

        invalidateByPrefix('public_catalog');
        invalidateByPrefix('resolve_domain');

        res.status(200).json({ success: true, message: "Configuración SEO guardada exitosamente." });
    } catch (error) {
        console.error("Error en updateSeo:", error);
        res.status(500).json({ success: false, message: "Error al actualizar configuración SEO." });
    }
};

// POST /api/catalogs/:id/seo/request-indexing
exports.requestIndexing = async (req, res) => {
    try {
        const catalogId = req.params.id;
        const { seo_title, seo_description, seo_keywords, seo_image_url } = req.body;

        const [rows] = await pool.execute(
            "SELECT id, user_id, name, slug, subdomain, custom_domain, cover_image_url, logo_url FROM catalogs WHERE id = ? AND user_id = ?",
            [catalogId, req.user.user_id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: "Catálogo no encontrado." });
        }

        const catalog = rows[0];
        const finalTitle = seo_title || catalog.name;
        const finalDesc = seo_description || '';
        const finalImg = seo_image_url || catalog.cover_image_url || null;

        // Actualizar datos de SEO y marcar estado como pending con la fecha actual
        await pool.execute(
            `UPDATE catalogs SET 
                seo_title = ?, 
                seo_description = ?, 
                seo_keywords = ?, 
                seo_image_url = ?, 
                seo_status = 'pending', 
                seo_requested_at = NOW() 
            WHERE id = ? AND user_id = ?`,
            [finalTitle, finalDesc, seo_keywords || null, finalImg, catalogId, req.user.user_id]
        );

        const canonicalUrl = getCanonicalUrl(catalog);
        const sitemapUrl = `https://nicaspotni.com/api/public/catalogs/${catalog.id}/sitemap.xml`;

        // Ping asíncrono a los buscadores (Google & Bing) sin bloquear la respuesta
        try {
            const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
            fetch(`https://www.google.com/ping?sitemap=${encodeURIComponent(sitemapUrl)}`).catch(() => {});
            fetch(`https://www.bing.com/ping?sitemap=${encodeURIComponent(sitemapUrl)}`).catch(() => {});
        } catch (pingErr) {
            // Ignorar errores de red en ping
        }

        // Invalidar caché público
        invalidateByPrefix('public_catalog');
        invalidateByPrefix('resolve_domain');

        res.status(200).json({
            success: true,
            message: "¡Solicitud enviada a Google con éxito! Los robots rastrearán tu catálogo.",
            data: {
                seo_status: 'pending',
                seo_requested_at: new Date().toISOString(),
                canonical_url: canonicalUrl,
                sitemap_url: sitemapUrl,
                estimated_days: "2 a 5 días hábiles"
            }
        });
    } catch (error) {
        console.error("Error en requestIndexing:", error);
        res.status(500).json({ success: false, message: "Error al enviar la solicitud a Google." });
    }
};

// GET /api/public/catalogs/:id/sitemap.xml
exports.getCatalogSitemap = async (req, res) => {
    try {
        const catalogParam = req.params.id;
        const [rows] = await pool.execute(
            "SELECT * FROM catalogs WHERE id = ? OR slug = ? OR subdomain = ?",
            [catalogParam, catalogParam, catalogParam]
        );

        if (rows.length === 0) {
            return res.status(404).send('Sitemap no encontrado');
        }

        const catalog = rows[0];
        const baseUrl = getCanonicalUrl(catalog);
        const [products] = await pool.execute(
            "SELECT id, name, updated_at, image_url, images FROM products WHERE user_id = ? ORDER BY created_at DESC",
            [catalog.user_id]
        );

        let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
        xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n`;
        
        // Entrada principal del catálogo
        const lastMod = catalog.created_at ? new Date(catalog.created_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
        xml += `  <url>\n`;
        xml += `    <loc>${baseUrl}</loc>\n`;
        xml += `    <lastmod>${lastMod}</lastmod>\n`;
        xml += `    <changefreq>daily</changefreq>\n`;
        xml += `    <priority>1.0</priority>\n`;
        if (catalog.seo_image_url || catalog.cover_image_url) {
            xml += `    <image:image>\n`;
            xml += `      <image:loc>${catalog.seo_image_url || catalog.cover_image_url}</image:loc>\n`;
            xml += `      <image:title>${catalog.seo_title || catalog.name}</image:title>\n`;
            xml += `    </image:image>\n`;
        }
        xml += `  </url>\n`;

        // Entradas de cada producto del catálogo
        for (const prod of products) {
            const prodMod = prod.updated_at ? new Date(prod.updated_at).toISOString().split('T')[0] : lastMod;
            xml += `  <url>\n`;
            xml += `    <loc>${baseUrl}/products/${prod.id}</loc>\n`;
            xml += `    <lastmod>${prodMod}</lastmod>\n`;
            xml += `    <changefreq>weekly</changefreq>\n`;
            xml += `    <priority>0.8</priority>\n`;
            if (prod.image_url) {
                xml += `    <image:image>\n`;
                xml += `      <image:loc>${prod.image_url}</image:loc>\n`;
                xml += `      <image:title><![CDATA[${prod.name}]]></image:title>\n`;
                xml += `    </image:image>\n`;
            }
            xml += `  </url>\n`;
        }

        xml += `</urlset>`;

        res.setHeader('Content-Type', 'application/xml');
        res.status(200).send(xml);
    } catch (error) {
        console.error("Error generando sitemap:", error);
        res.status(500).send("Error generando sitemap XML");
    }
};

// GET /sitemap.xml (Global)
exports.getGlobalSitemap = async (req, res) => {
    try {
        const [catalogs] = await pool.execute(
            "SELECT id, name, slug, subdomain, custom_domain, cover_image_url, seo_image_url, seo_title, created_at FROM catalogs WHERE status = 'published' AND review_status = 'approved'"
        );

        let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
        xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
        
        // Home page
        xml += `  <url>\n`;
        xml += `    <loc>https://nicaspotni.com</loc>\n`;
        xml += `    <changefreq>daily</changefreq>\n`;
        xml += `    <priority>1.0</priority>\n`;
        xml += `  </url>\n`;

        for (const cat of catalogs) {
            const url = getCanonicalUrl(cat);
            const date = cat.created_at ? new Date(cat.created_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
            xml += `  <url>\n`;
            xml += `    <loc>${url}</loc>\n`;
            xml += `    <lastmod>${date}</lastmod>\n`;
            xml += `    <changefreq>daily</changefreq>\n`;
            xml += `    <priority>0.9</priority>\n`;
            xml += `  </url>\n`;
        }

        xml += `</urlset>`;

        res.setHeader('Content-Type', 'application/xml');
        res.status(200).send(xml);
    } catch (error) {
        console.error("Error generando sitemap global:", error);
        res.status(500).send("Error generando sitemap XML");
    }
};
