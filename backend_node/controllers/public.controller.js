const pool = require('../config/db');
const jwt = require('jsonwebtoken');
const { cache, CACHE_TTL, cacheKey, invalidateByPrefix } = require('../config/cache');

// Helper para validar si un catálogo es accesible públicamente o solo para su dueño / admin
const checkCatalogAccess = (req, catalog) => {
    // Si está aprobado por SuperAdmin y publicado, está disponible para todo público
    if (catalog.status === 'published' && catalog.review_status === 'approved') {
        return { allowed: true, is_preview: false };
    }

    // Si no está aprobado, verificar si la petición viene autenticada con token del dueño o un admin
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
        const token = req.headers.authorization.split(' ')[1];
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            if (decoded.user_id === catalog.user_id || decoded.role === 'superadmin' || decoded.role === 'admin') {
                return { allowed: true, is_preview: true };
            }
        } catch (err) {}
    }

    // Denegado para visitantes públicos
    return { 
        allowed: false, 
        in_review: true, 
        review_status: catalog.review_status || 'pending_review',
        status: catalog.status || 'draft',
        message: "Este catálogo se encuentra en proceso de revisión por los administradores y aún no está disponible públicamente." 
    };
};

exports.getCatalog = async (req, res) => {
    try {
        const catalog_id = req.params.catalog_id;
        const key = cacheKey('public_catalog', catalog_id);

        // Cache HIT solo si no hay header de auth (para no cachear preview privado)
        if (!req.headers.authorization) {
            const cached = cache.get(key);
            if (cached !== undefined) {
                res.setHeader('X-Cache', 'HIT');
                return res.status(200).json(cached);
            }
        }

        const [catalogRows] = await pool.execute(
            "SELECT c.*, t.html_content as html_template_content FROM catalogs c LEFT JOIN html_templates t ON c.html_template_id = t.id WHERE c.id = ? OR c.uuid = ?",
            [catalog_id, catalog_id]
        );
        
        if (catalogRows.length > 0) {
            const catalog = catalogRows[0];

            // Validar acceso / revisión
            const access = checkCatalogAccess(req, catalog);
            if (!access.allowed) {
                return res.status(403).json({ 
                    success: false, 
                    in_review: true, 
                    review_status: access.review_status,
                    status: access.status,
                    message: access.message,
                    data: {
                        name: catalog.name,
                        logo_url: catalog.logo_url || catalog.logoUrl,
                        review_status: catalog.review_status
                    }
                });
            }

            let categories = [];
            try {
                const [catRows] = await pool.execute(
                    "SELECT * FROM categories WHERE user_id = ? AND catalog_id = ?", 
                    [catalog.user_id, catalog.id]
                );
                categories = catRows;
            } catch (err) {}

            // Aislar productos estrictamente al catálogo
            const [prodRows] = await pool.execute(
                "SELECT * FROM products WHERE catalog_id = ? AND (status != 'hidden' OR status IS NULL) ORDER BY created_at DESC", 
                [catalog.id]
            );
            
            catalog.categories = categories;
            catalog.products = prodRows;
            catalog.is_preview = access.is_preview;

            const response = { success: true, message: "", data: catalog };

            if (!access.is_preview) {
                cache.set(key, response, CACHE_TTL.PUBLIC_CATALOG);
            }
            res.setHeader('X-Cache', 'MISS');
            res.status(200).json(response);
        } else {
            res.status(404).json({ success: false, message: "Catálogo no encontrado.", data: null });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

exports.resolveDomain = async (req, res) => {
    try {
        const { hostname } = req.query;
        if (!hostname) return res.status(400).json({ success: false, message: "Hostname requerido" });

        const key = cacheKey('resolve_domain', hostname);
        if (!req.headers.authorization) {
            const cached = cache.get(key);
            if (cached !== undefined) {
                res.setHeader('X-Cache', 'HIT');
                if (cached.data?.id) {
                    pool.execute("UPDATE catalogs SET views = views + 1 WHERE id = ?", [cached.data.id]).catch(() => {});
                }
                return res.status(200).json(cached);
            }
        }

        let catalog = null;

        // 1. Check custom_domain
        let [rows] = await pool.execute(
            "SELECT c.*, t.html_content as html_template_content FROM catalogs c LEFT JOIN html_templates t ON c.html_template_id = t.id WHERE c.custom_domain = ?",
            [hostname]
        );
        if (rows.length > 0) {
            catalog = rows[0];
        } else {
            // 2. Check subdomain
            let subPart = hostname.split('.')[0];
            let [subRows] = await pool.execute(
                "SELECT c.*, t.html_content as html_template_content FROM catalogs c LEFT JOIN html_templates t ON c.html_template_id = t.id WHERE c.subdomain = ? OR c.slug = ?",
                [subPart, subPart]
            );
            if (subRows.length > 0) {
                catalog = subRows[0];
                
                // Redirección a dominio personalizado si lo tiene
                if (catalog.custom_domain && catalog.custom_domain.trim()) {
                    const targetDomain = catalog.custom_domain.trim().replace(/^https?:\/\//, '');
                    const redirectResponse = {
                        success: true,
                        redirect: true,
                        redirectTo: `https://${targetDomain}`,
                        message: "Redirigiendo al dominio personalizado principal..."
                    };
                    if (catalog.status === 'published' && catalog.review_status === 'approved') {
                        cache.set(key, redirectResponse, CACHE_TTL.PUBLIC_CATALOG);
                    }
                    return res.status(200).json(redirectResponse);
                }
            }
        }

        if (catalog) {
            // Validar acceso / revisión
            const access = checkCatalogAccess(req, catalog);
            if (!access.allowed) {
                return res.status(403).json({ 
                    success: false, 
                    in_review: true, 
                    review_status: access.review_status,
                    status: access.status,
                    message: access.message,
                    data: {
                        name: catalog.name,
                        logo_url: catalog.logo_url || catalog.logoUrl,
                        review_status: catalog.review_status
                    }
                });
            }

            // Increment views async without blocking
            pool.execute("UPDATE catalogs SET views = views + 1 WHERE id = ?", [catalog.id]).catch(() => {});
            
            catalog.is_preview = access.is_preview;
            const response = { success: true, data: catalog };
            if (!access.is_preview) {
                cache.set(key, response, CACHE_TTL.PUBLIC_CATALOG);
            }
            res.setHeader('X-Cache', 'MISS');
            res.status(200).json(response);
        } else {
            res.status(404).json({ success: false, message: "Catálogo no encontrado." });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor." });
    }
};

exports.getCatalogBySlug = async (req, res) => {
    try {
        const slug = req.params.slug;
        const key = cacheKey('public_catalog_slug', slug);

        if (!req.headers.authorization) {
            const cached = cache.get(key);
            if (cached !== undefined) {
                res.setHeader('X-Cache', 'HIT');
                return res.status(200).json(cached);
            }
        }

        const [catalogRows] = await pool.execute(
            "SELECT c.*, t.html_content as html_template_content FROM catalogs c LEFT JOIN html_templates t ON c.html_template_id = t.id WHERE c.slug = ? OR c.subdomain = ? OR c.id = ? OR c.uuid = ?",
            [slug, slug, slug, slug]
        );

        if (catalogRows.length > 0) {
            const catalog = catalogRows[0];

            // Validar acceso / revisión
            const access = checkCatalogAccess(req, catalog);
            if (!access.allowed) {
                return res.status(403).json({ 
                    success: false, 
                    in_review: true, 
                    review_status: access.review_status,
                    status: access.status,
                    message: access.message,
                    data: {
                        name: catalog.name,
                        logo_url: catalog.logo_url || catalog.logoUrl,
                        review_status: catalog.review_status
                    }
                });
            }

            let categories = [];
            try {
                const [catRows] = await pool.execute(
                    "SELECT * FROM categories WHERE user_id = ? AND catalog_id = ?", 
                    [catalog.user_id, catalog.id]
                );
                categories = catRows;
            } catch (err) {}

            // Aislar productos estrictamente al catálogo
            const [prodRows] = await pool.execute(
                "SELECT * FROM products WHERE catalog_id = ? AND (status != 'hidden' OR status IS NULL) ORDER BY created_at DESC", 
                [catalog.id]
            );
            
            catalog.categories = categories;
            catalog.products = prodRows;
            catalog.is_preview = access.is_preview;

            const response = { success: true, message: "", data: catalog };
            if (!access.is_preview) {
                cache.set(key, response, CACHE_TTL.PUBLIC_CATALOG);
            }
            res.setHeader('X-Cache', 'MISS');
            res.status(200).json(response);
        } else {
            res.status(404).json({ success: false, message: "Catálogo no encontrado.", data: null });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

exports.getPublicProducts = async (req, res) => {
    try {
        const { catalog_id, uuid, slug, limit = 50, is_offer } = req.query;
        const key = cacheKey('public_products', catalog_id || uuid || slug || 'none', is_offer || '0', limit);

        if (!req.headers.authorization) {
            const cached = cache.get(key);
            if (cached !== undefined) {
                res.setHeader('X-Cache', 'HIT');
                return res.status(200).json(cached);
            }
        }

        let resolvedCatalog = null;

        if (uuid) {
            const [cats] = await pool.execute(
                "SELECT id, user_id, status, review_status FROM catalogs WHERE uuid = ?",
                [uuid]
            );
            if (cats.length > 0) resolvedCatalog = cats[0];
        } else if (slug) {
            const [cats] = await pool.execute(
                "SELECT id, user_id, status, review_status FROM catalogs WHERE slug = ? OR subdomain = ? OR id = ? OR uuid = ?",
                [slug, slug, slug, slug]
            );
            if (cats.length > 0) resolvedCatalog = cats[0];
        } else if (catalog_id) {
            const [cats] = await pool.execute(
                "SELECT id, user_id, status, review_status FROM catalogs WHERE id = ? OR uuid = ?",
                [catalog_id, catalog_id]
            );
            if (cats.length > 0) resolvedCatalog = cats[0];
        }

        // Si no se especifica un catálogo válido, no exponer productos de toda la base de datos
        if (!resolvedCatalog) {
            return res.status(200).json({ success: true, message: "", data: [] });
        }

        const access = checkCatalogAccess(req, resolvedCatalog);
        if (!access.allowed) {
            return res.status(403).json({ success: false, in_review: true, data: [] });
        }

        let query = "SELECT * FROM products WHERE catalog_id = ? AND (status != 'hidden' OR status IS NULL)";
        let params = [resolvedCatalog.id];

        if (is_offer === 'true' || is_offer === '1') {
            query += " AND is_offer = 1";
        }

        query += " ORDER BY created_at DESC LIMIT " + (parseInt(limit) || 50);

        const [rows] = await pool.execute(query, params);
        const response = { success: true, message: "", data: rows };

        if (!req.headers.authorization && !access.is_preview) {
            cache.set(key, response, CACHE_TTL.PUBLIC_PRODUCTS);
        }
        res.setHeader('X-Cache', 'MISS');
        res.status(200).json(response);
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

exports.logError = async (req, res) => {
    try {
        const { error_message, stack_trace, url, source, catalog_id, error, message, stack, component, componentStack } = req.body;
        
        // Determinar si hay usuario logueado por un token (opcional)
        let user_id = null;
        
        await pool.execute(
            `INSERT INTO error_logs (error_name, error_message, stack_trace, component, component_stack, url, created_at)
             VALUES (?, ?, ?, ?, ?, ?, NOW())`,
            [
                error || 'Unknown Error',
                message || '',
                stack || '',
                component || '',
                componentStack || '',
                url || ''
            ]
        );
        
        res.status(200).json({ success: true });
    } catch (dbError) {
        // Fallback silencioso si la tabla no existe o hay error de bd
        res.status(200).json({ success: false, note: 'could_not_log' });
    }
};

exports.getPublicProduct = async (req, res) => {
    try {
        const product_id = req.params.id;
        
        const [prodRows] = await pool.execute(
            "SELECT * FROM products WHERE id = ? AND (status != 'hidden' OR status IS NULL)", 
            [product_id]
        );
        
        if (prodRows.length > 0) {
            res.status(200).json({ success: true, message: "", data: prodRows[0] });
        } else {
            res.status(404).json({ success: false, message: "Producto no encontrado.", data: null });
        }
    } catch (error) {
        console.error("Error al obtener producto público:", error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};
