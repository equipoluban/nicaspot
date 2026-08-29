const pool = require('../config/db');

const getPlanLimits = (plan_id) => {
    switch (plan_id) {
        case 'pro':
            return { catalogs: 3, products_per_catalog: 50 };
        case 'enterprise':
            return { catalogs: 9999, products_per_catalog: 99999 }; // Ilimitado o muy alto
        case 'free':
        default:
            return { catalogs: 1, products_per_catalog: 10 };
    }
};

exports.checkCatalogLimit = async (req, res, next) => {
    try {
        const userId = req.user.user_id; // Viene del middleware de auth (verifyToken)

        // 1. Obtener plan actual del usuario
        const [users] = await pool.execute('SELECT plan_id FROM users WHERE id = ?', [userId]);
        if (!users.length) return res.status(404).json({ success: false, message: 'Usuario no encontrado' });

        const planId = users[0].plan_id || 'free';
        const limits = getPlanLimits(planId);

        // 2. Contar catálogos actuales
        const [catalogs] = await pool.execute('SELECT COUNT(*) as count FROM catalogs WHERE user_id = ?', [userId]);
        const currentCatalogs = catalogs[0].count;

        if (currentCatalogs >= limits.catalogs) {
            return res.status(403).json({
                success: false,
                message: `Límite de catálogos alcanzado para el plan ${planId.toUpperCase()}. El máximo es ${limits.catalogs}. Mejora tu plan para crear más.`
            });
        }

        next();
    } catch (error) {
        console.error('Error en checkCatalogLimit:', error);
        res.status(500).json({ success: false, message: 'Error al verificar límites de suscripción' });
    }
};

exports.checkProductLimit = async (req, res, next) => {
    try {
        const userId = req.user.user_id;
        const catalogId = req.body.catalog_id || req.params.catalogId; // Depende de cómo venga en la ruta

        if (!catalogId) {
            // Si por alguna razón no envían catalog_id, permitimos que el controlador lo valide
            return next();
        }

        // 1. Obtener plan
        const [users] = await pool.execute('SELECT plan_id FROM users WHERE id = ?', [userId]);
        if (!users.length) return res.status(404).json({ success: false, message: 'Usuario no encontrado' });

        const planId = users[0].plan_id || 'free';
        const limits = getPlanLimits(planId);

        // 2. Contar productos en este catálogo (asumimos que la tabla products tiene catalog_id y user_id)
        // Revisaremos cómo está estructurada la tabla products. Si solo tiene catalog_id, contamos por catalog_id.
        const [products] = await pool.execute('SELECT COUNT(*) as count FROM products WHERE catalog_id = ?', [catalogId]);
        const currentProducts = products[0].count;

        if (currentProducts >= limits.products_per_catalog) {
            return res.status(403).json({
                success: false,
                message: `Límite de productos alcanzado para el plan ${planId.toUpperCase()}. El máximo es ${limits.products_per_catalog} productos por catálogo. Mejora tu plan para añadir más.`
            });
        }

        next();
    } catch (error) {
        console.error('Error en checkProductLimit:', error);
        res.status(500).json({ success: false, message: 'Error al verificar límites de productos' });
    }
};
