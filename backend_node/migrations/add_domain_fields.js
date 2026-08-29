const pool = require('../config/db');

async function migrate() {
    console.log('🔄 Iniciando migración de campos de Dominio y DNS para catalogs...');
    try {
        const columns = [
            { name: 'domain_status', query: "ALTER TABLE catalogs ADD COLUMN domain_status ENUM('none', 'connected', 'dns_propagating', 'pending_purchase') DEFAULT 'none';" },
            { name: 'domain_dns_verified_at', query: "ALTER TABLE catalogs ADD COLUMN domain_dns_verified_at TIMESTAMP NULL DEFAULT NULL;" },
            { name: 'domain_provider', query: "ALTER TABLE catalogs ADD COLUMN domain_provider VARCHAR(100) DEFAULT NULL;" },
            { name: 'domain_auto_renew', query: "ALTER TABLE catalogs ADD COLUMN domain_auto_renew TINYINT(1) DEFAULT 0;" }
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

        console.log('🎉 Migración de Dominio finalizada exitosamente.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error en la migración de dominios:', error);
        process.exit(1);
    }
}

migrate();
