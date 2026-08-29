const pool = require('../config/db');

async function migrate() {
    console.log('🔄 Iniciando migración de campos SEO y Google Indexing para catalogs...');
    try {
        const columns = [
            { name: 'seo_title', query: "ALTER TABLE catalogs ADD COLUMN seo_title VARCHAR(255) DEFAULT NULL;" },
            { name: 'seo_description', query: "ALTER TABLE catalogs ADD COLUMN seo_description TEXT DEFAULT NULL;" },
            { name: 'seo_keywords', query: "ALTER TABLE catalogs ADD COLUMN seo_keywords VARCHAR(500) DEFAULT NULL;" },
            { name: 'seo_image_url', query: "ALTER TABLE catalogs ADD COLUMN seo_image_url VARCHAR(255) DEFAULT NULL;" },
            { name: 'seo_status', query: "ALTER TABLE catalogs ADD COLUMN seo_status ENUM('not_requested', 'pending', 'indexed') DEFAULT 'not_requested';" },
            { name: 'seo_requested_at', query: "ALTER TABLE catalogs ADD COLUMN seo_requested_at TIMESTAMP NULL DEFAULT NULL;" },
            { name: 'seo_indexed_at', query: "ALTER TABLE catalogs ADD COLUMN seo_indexed_at TIMESTAMP NULL DEFAULT NULL;" }
        ];

        for (const col of columns) {
            try {
                await pool.query(col.query);
                console.log(`✅ Columna ${col.name} agregada exitosamente.`);
            } catch (err) {
                if (err.code === 'ER_DUP_FIELDNAME' || err.message.includes('Duplicate column')) {
                    console.log(`ℹ️ Columna ${col.name} ya existía.`);
                } else {
                    console.error(`⚠️ Error al agregar columna ${col.name}:`, err.message);
                }
            }
        }

        console.log('🎉 Migración de SEO finalizada exitosamente.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error en la migración de SEO:', error);
        process.exit(1);
    }
}

migrate();
