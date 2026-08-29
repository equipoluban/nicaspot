const pool = require('../config/db');
const { v4: uuidv4 } = require('uuid');
const { cache, cacheKey, invalidateByPrefix } = require('../config/cache');
const jwt = require('jsonwebtoken');

exports.list = async (req, res) => {
    try {
        const [catalogs] = await pool.execute("SELECT * FROM catalogs WHERE user_id = ? ORDER BY created_at DESC", [req.user.user_id]);
        res.status(200).json({ success: true, message: "", data: catalogs });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

exports.init = async (req, res) => {
    try {
        const { name, phone, subdomain, description, cover_image_url, logo_url } = req.body || {};
        
        // 1. Validar Nombre
        const [nameCheck] = await pool.execute("SELECT id FROM catalogs WHERE name = ?", [name]);
        if (nameCheck.length > 0) {
            return res.status(400).json({ success: false, message: "Este nombre de catálogo ya está registrado. Por favor elige otro." });
        }

        // 2. Validar Subdominio
        if (subdomain) {
            const [subCheck] = await pool.execute("SELECT id FROM catalogs WHERE subdomain = ?", [subdomain]);
            if (subCheck.length > 0) {
                return res.status(400).json({ success: false, message: "El subdominio ya está en uso por otro catálogo." });
            }
        }

        const uuid = uuidv4();
        const defaultLayout = JSON.stringify({}); // Initial empty craft layout
        
        const [result] = await pool.execute(
            "INSERT INTO catalogs (user_id, uuid, name, description, phone, subdomain, cover_image_url, logo_url, layout_data, status, review_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            [req.user.user_id, uuid, name || 'Catálogo sin título', description || '', phone || '', subdomain || null, cover_image_url || null, logo_url || null, defaultLayout, 'draft', 'pending_review']
        );
        
        res.status(201).json({ success: true, message: "Borrador inicializado.", data: { id: result.insertId, uuid } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error al inicializar catálogo.", data: null });
    }
};

exports.checkSubdomain = async (req, res) => {
    try {
        const { subdomain } = req.query;
        if (!subdomain) {
            return res.status(400).json({ success: false, message: "Subdominio es requerido." });
        }

        const cleanSub = subdomain.toLowerCase().replace(/[^a-z0-9-]/g, '');
        
        // Comprobar si existe
        const [rows] = await pool.execute("SELECT id FROM catalogs WHERE subdomain = ?", [cleanSub]);
        if (rows.length === 0) {
            return res.status(200).json({ success: true, available: true, suggestions: [] });
        }

        // Si está ocupado, generar sugerencias
        const baseSuggestions = [
            `${cleanSub}shop`,
            `${cleanSub}store`,
            `${cleanSub}ni`,
            `${cleanSub}online`,
            `${cleanSub}1`
        ];

        // Verificar disponibilidad de sugerencias (para simplificar, podríamos traer todos los subdominios que empiecen con cleanSub, pero probamos directo)
        const [existing] = await pool.execute(
            "SELECT subdomain FROM catalogs WHERE subdomain IN (?, ?, ?, ?, ?)",
            baseSuggestions
        );
        const occupied = existing.map(row => row.subdomain);
        
        const suggestions = baseSuggestions.filter(s => !occupied.includes(s)).slice(0, 3);

        return res.status(200).json({ success: true, available: false, suggestions });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor." });
    }
};

exports.getByUuid = async (req, res) => {
    try {
        const { uuid } = req.params;
        const [rows] = await pool.execute("SELECT * FROM catalogs WHERE uuid = ? AND user_id = ?", [uuid, req.user.user_id]);
        
        if (rows.length > 0) {
            res.status(200).json({ success: true, message: "", data: rows[0] });
        } else {
            res.status(404).json({ success: false, message: "Catálogo no encontrado.", data: null });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

exports.getOne = async (req, res) => {
    try {
        const catalog_id = req.params.id;
        const [rows] = await pool.execute("SELECT * FROM catalogs WHERE id = ? AND user_id = ?", [catalog_id, req.user.user_id]);
        
        if (rows.length > 0) {
            res.status(200).json({ success: true, message: "", data: rows[0] });
        } else {
            res.status(404).json({ success: false, message: "Catálogo no encontrado.", data: null });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

exports.update = async (req, res) => {
    try {
        const catalog_id = req.params.id;
        const { name, title, description, phone, cover_image_url, logo_url, palette_id, layout_data, global_styles, status } = req.body;
        
        const finalName = name || title || 'Catálogo sin título';
        
        let query = "UPDATE catalogs SET name=?";
        let params = [finalName];
        
        if (description !== undefined) {
            query += ", description=?";
            params.push(description);
        }
        if (status !== undefined) {
            query += ", status=?";
            params.push(status);
        }
        if (phone !== undefined) {
            query += ", phone=?";
            params.push(phone);
        }
        if (cover_image_url !== undefined) {
            query += ", cover_image_url=?";
            params.push(cover_image_url);
        }
        if (logo_url !== undefined) {
            query += ", logo_url=?";
            params.push(logo_url);
        }
        if (palette_id !== undefined) {
            query += ", palette_id=?";
            params.push(palette_id);
        }
        if (layout_data) {
            query += ", layout_data=?";
            params.push(typeof layout_data === 'string' ? layout_data : JSON.stringify(layout_data));
        }
        if (global_styles) {
            query += ", global_styles=?";
            params.push(typeof global_styles === 'string' ? global_styles : JSON.stringify(global_styles));
        }
        
        query += " WHERE id=? AND user_id=?";
        params.push(catalog_id, req.user.user_id);
        
        await pool.execute(query, params);

        // Invalidate public cache so changes appear immediately
        invalidateByPrefix('public_catalog');
        invalidateByPrefix('resolve_domain');
        invalidateByPrefix('public_catalog_slug');
        invalidateByPrefix('public_products');
        
        res.status(200).json({ success: true, message: "Catálogo actualizado.", data: null });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error al actualizar catálogo.", data: null });
    }
};

// Generador recursivo de slug único
const generateUniqueSlug = async (baseSlug, suffix = 0) => {
    const slugToCheck = suffix === 0 ? baseSlug : `${baseSlug}-${suffix}`;
    const [rows] = await pool.execute("SELECT id FROM catalogs WHERE slug = ?", [slugToCheck]);
    if (rows.length === 0) {
        return slugToCheck; // El slug está disponible
    }
    return generateUniqueSlug(baseSlug, suffix + 1);
};

exports.publish = async (req, res) => {
    try {
        const catalog_id = req.params.id;
        const { subdomain, custom_domain } = req.body || {};
        
        // Primero obtener el catálogo para ver su nombre y generar el slug si no tiene
        const [rows] = await pool.execute("SELECT name, slug, subdomain, custom_domain, review_status FROM catalogs WHERE id = ? AND user_id = ?", [catalog_id, req.user.user_id]);
        if (rows.length === 0) return res.status(404).json({ success: false, message: "No encontrado" });
        
        const catalog = rows[0];
        let finalSlug = catalog.slug;
        
        if (!finalSlug) {
            // Limpiar string para crear un slug base (ej. "Mi Catálogo 1" -> "mi-catalogo-1")
            const baseSlug = catalog.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
            finalSlug = await generateUniqueSlug(baseSlug || 'catalogo');
        }

        // Validate uniqueness of subdomain if provided
        let finalSubdomain = subdomain !== undefined ? (subdomain.toLowerCase().trim() || null) : catalog.subdomain;
        if (finalSubdomain) {
            const [subCheck] = await pool.execute("SELECT id FROM catalogs WHERE subdomain = ? AND id != ?", [finalSubdomain, catalog_id]);
            if (subCheck.length > 0) {
                return res.status(400).json({ success: false, message: "El subdominio ya está en uso por otro catálogo." });
            }
        } else if (!catalog.subdomain) {
            // Default to slug if it doesn't have one
            const [subCheck] = await pool.execute("SELECT id FROM catalogs WHERE subdomain = ? AND id != ?", [finalSlug, catalog_id]);
            if (subCheck.length === 0) {
                finalSubdomain = finalSlug;
            }
        }

        // Validate uniqueness of custom_domain if provided
        let finalCustomDomain = custom_domain !== undefined ? (custom_domain.toLowerCase().trim() || null) : catalog.custom_domain;
        if (finalCustomDomain) {
            const [domainCheck] = await pool.execute("SELECT id FROM catalogs WHERE custom_domain = ? AND id != ?", [finalCustomDomain, catalog_id]);
            if (domainCheck.length > 0) {
                return res.status(400).json({ success: false, message: "El dominio personalizado ya está en uso." });
            }
        }

        if (catalog.review_status !== 'approved') {
            await pool.execute(
                "UPDATE catalogs SET review_status = 'pending_review', status = 'draft', slug = ?, subdomain = ?, custom_domain = ? WHERE id = ? AND user_id = ?",
                [finalSlug, finalSubdomain, finalCustomDomain, catalog_id, req.user.user_id]
            );

            invalidateByPrefix('public_catalog');
            invalidateByPrefix('resolve_domain');
            invalidateByPrefix('public_products');

            return res.status(200).json({ 
                success: true, 
                message: "Catálogo enviado a revisión. Será publicado cuando un administrador lo apruebe.", 
                data: { slug: finalSlug, subdomain: finalSubdomain, custom_domain: finalCustomDomain, review_status: 'pending_review' } 
            });
        }

        await pool.execute(
            "UPDATE catalogs SET status = 'published', slug = ?, subdomain = ?, custom_domain = ?, published_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?",
            [finalSlug, finalSubdomain, finalCustomDomain, catalog_id, req.user.user_id]
        );
        
        invalidateByPrefix('public_catalog');
        invalidateByPrefix('resolve_domain');
        invalidateByPrefix('public_products');

        res.status(200).json({ success: true, message: "Catálogo publicado.", data: { slug: finalSlug, subdomain: finalSubdomain, custom_domain: finalCustomDomain, review_status: 'approved' } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error al publicar.", data: null });
    }
};

exports.unpublish = async (req, res) => {
    try {
        const catalog_id = req.params.id;
        
        await pool.execute(
            "UPDATE catalogs SET status = 'draft' WHERE id = ? AND user_id = ?",
            [catalog_id, req.user.user_id]
        );
        
        invalidateByPrefix('public_catalog');
        invalidateByPrefix('resolve_domain');
        invalidateByPrefix('public_products');

        res.status(200).json({ success: true, message: "Catálogo despublicado (Borrador).", data: null });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error al despublicar.", data: null });
    }
};

exports.delete = async (req, res) => {
    try {
        const catalog_id = req.params.id;
        
        // 1. Validar que el catálogo exista y pertenezca al usuario (o admin)
        const [existing] = await pool.execute(
            "SELECT id FROM catalogs WHERE id=? AND (user_id=? OR ?='admin' OR ?='superadmin')",
            [catalog_id, req.user.user_id, req.user.role, req.user.role]
        );

        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Catálogo no encontrado o sin permisos.", data: null });
        }

        // 2. Eliminar productos y categorías vinculados a este catálogo
        await pool.execute("DELETE FROM products WHERE catalog_id = ?", [catalog_id]);
        await pool.execute("DELETE FROM categories WHERE catalog_id = ?", [catalog_id]);

        // 3. Eliminar el catálogo
        await pool.execute("DELETE FROM catalogs WHERE id = ?", [catalog_id]);
        
        // Invalidate all public cache entries
        invalidateByPrefix('public_catalog');
        invalidateByPrefix('resolve_domain');
        invalidateByPrefix('public_catalog_slug');
        invalidateByPrefix('public_products');
        
        res.status(200).json({ success: true, message: "Catálogo y sus productos eliminados correctamente.", data: null });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

// --- Nuevos Endpoints ---

exports.schedule = async (req, res) => {
    try {
        const catalog_id = req.params.id;
        const { scheduled_at } = req.body;
        
        await pool.execute(
            "UPDATE catalogs SET status = 'scheduled', scheduled_at = ? WHERE id = ? AND user_id = ?",
            [scheduled_at, catalog_id, req.user.user_id]
        );
        
        res.status(200).json({ success: true, message: "Catálogo programado." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error al programar." });
    }
};

exports.getTemplates = async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM catalogs WHERE is_template = TRUE");
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error obteniendo plantillas." });
    }
};

exports.saveTemplate = async (req, res) => {
    try {
        const { name, layout_data, global_styles, template_category } = req.body;
        
        const [result] = await pool.execute(
            "INSERT INTO catalogs (user_id, uuid, name, layout_data, global_styles, is_template, template_category) VALUES (?, UUID(), ?, ?, ?, TRUE, ?)",
            [req.user.user_id, name, JSON.stringify(layout_data), JSON.stringify(global_styles), template_category]
        );
        
        res.status(201).json({ success: true, message: "Guardado como plantilla.", data: { id: result.insertId } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error al guardar plantilla." });
    }
};

exports.getVersions = async (req, res) => {
    try {
        const catalog_id = req.params.id;
        const [rows] = await pool.execute("SELECT * FROM catalog_versions WHERE catalog_id = ? ORDER BY created_at DESC", [catalog_id]);
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error obteniendo versiones." });
    }
};

exports.revertVersion = async (req, res) => {
    try {
        const catalog_id = req.params.id;
        const { version } = req.params;
        
        const [rows] = await pool.execute("SELECT layout_data, global_styles FROM catalog_versions WHERE catalog_id = ? AND version_number = ?", [catalog_id, version]);
        if (rows.length === 0) return res.status(404).json({ success: false, message: "Versión no encontrada." });
        
        const ver = rows[0];
        await pool.execute(
            "UPDATE catalogs SET layout_data = ?, global_styles = ? WHERE id = ? AND user_id = ?",
            [JSON.stringify(ver.layout_data), JSON.stringify(ver.global_styles), catalog_id, req.user.user_id]
        );
        
        res.status(200).json({ success: true, message: "Catálogo revertido a versión " + version, data: ver });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error al revertir versión." });
    }
};

exports.getBySlug = async (req, res) => {
    try {
        const { slug } = req.params;
        const [rows] = await pool.execute("SELECT * FROM catalogs WHERE slug = ? AND status = 'published'", [slug]);
        
        if (rows.length > 0) {
            await pool.execute("UPDATE catalogs SET views = views + 1 WHERE id = ?", [rows[0].id]);
            res.status(200).json({ success: true, data: rows[0] });
        } else {
            res.status(404).json({ success: false, message: "Catálogo público no encontrado o no publicado." });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor." });
    }
};

exports.resolveDomain = async (req, res) => {
    try {
        const { hostname } = req.query;
        if (!hostname) return res.status(400).json({ success: false, message: "Hostname requerido" });

        let catalog = null;
        
        // 1. Check custom_domain
        let [rows] = await pool.execute("SELECT * FROM catalogs WHERE custom_domain = ?", [hostname]);
        if (rows.length > 0) {
            catalog = rows[0];
        } else {
            // 2. Check subdomain
            let subPart = hostname.split('.')[0];
            let [subRows] = await pool.execute("SELECT * FROM catalogs WHERE subdomain = ? OR slug = ?", [subPart, subPart]);
            if (subRows.length > 0) {
                catalog = subRows[0];
                if (catalog.custom_domain && catalog.custom_domain.trim()) {
                    const targetDomain = catalog.custom_domain.trim().replace(/^https?:\/\//, '');
                    return res.status(200).json({
                        success: true,
                        redirect: true,
                        redirectTo: `https://${targetDomain}`,
                        message: "Redirigiendo al dominio personalizado principal..."
                    });
                }
            }
        }
        
        if (catalog) {
            await pool.execute("UPDATE catalogs SET views = views + 1 WHERE id = ?", [catalog.id]).catch(() => {});
            res.status(200).json({ success: true, data: catalog });
        } else {
            res.status(404).json({ success: false, message: "Catálogo no encontrado." });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor." });
    }
};

exports.getSsoToken = async (req, res) => {
    try {
        const catalog_id = req.params.id;
        
        // Ensure catalog belongs to user
        const [rows] = await pool.execute("SELECT id FROM catalogs WHERE id = ? AND user_id = ?", [catalog_id, req.user.user_id]);
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: "Catálogo no encontrado o acceso denegado." });
        }

        // Generate a short-lived token (1 minute) for SSO
        const ssoToken = jwt.sign(
            { user_id: req.user.user_id, sso: true },
            process.env.JWT_SECRET,
            { expiresIn: '1m' }
        );

        res.status(200).json({ success: true, token: ssoToken });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error al generar token SSO." });
    }
};
