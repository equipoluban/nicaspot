/**
 * Migración: Agrega columnas de dominio faltantes a la tabla `catalogs`.
 * Ejecutar con: node migrate_domain_columns.js
 */
const pool = require('./config/db');

const migrate = async () => {
    console.log('🚀 Iniciando migración de columnas de dominio en catalogs...');

    const alterStatements = [
        // Columna subdomain (puede ya existir)
        "ALTER TABLE catalogs ADD COLUMN subdomain VARCHAR(255) NULL;",
        // Columna custom_domain (puede ya existir)
        "ALTER TABLE catalogs ADD COLUMN custom_domain VARCHAR(255) NULL;",
        // Estado del dominio
        "ALTER TABLE catalogs ADD COLUMN domain_status VARCHAR(50) NULL DEFAULT NULL COMMENT 'none | pending | connected';",
        // Proveedor del dominio
        "ALTER TABLE catalogs ADD COLUMN domain_provider VARCHAR(100) NULL DEFAULT NULL;",
        // Auto-renovación
        "ALTER TABLE catalogs ADD COLUMN domain_auto_renew TINYINT(1) NULL DEFAULT 0;",
        // Fecha de verificación DNS
        "ALTER TABLE catalogs ADD COLUMN domain_dns_verified_at DATETIME NULL DEFAULT NULL;",
        // Columnas de review que también se consultan
        "ALTER TABLE catalogs ADD COLUMN review_status VARCHAR(50) NULL DEFAULT NULL;",
        // coverImageUrl (nombre alternativo)
        "ALTER TABLE catalogs ADD COLUMN coverImageUrl VARCHAR(512) NULL DEFAULT NULL;",
        // logoUrl (nombre alternativo)
        "ALTER TABLE catalogs ADD COLUMN logoUrl VARCHAR(512) NULL DEFAULT NULL;",
    ];

    let success = 0;
    let skipped = 0;
    let errors = 0;

    for (const query of alterStatements) {
        try {
            await pool.query(query);
            console.log(`  ✅ OK: ${query.split('ADD COLUMN')[1]?.split(' ')[1] || query}`);
            success++;
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log(`  ⏭️  Ya existe, se omite: ${query.split('ADD COLUMN')[1]?.split(' ')[1]}`);
                skipped++;
            } else {
                console.error(`  ❌ Error: ${err.message}`);
                console.error(`     Query: ${query}`);
                errors++;
            }
        }
    }

    console.log(`\n📊 Resultado:`);
    console.log(`   ✅ Agregadas: ${success}`);
    console.log(`   ⏭️  Omitidas (ya existen): ${skipped}`);
    console.log(`   ❌ Errores: ${errors}`);
    console.log('\n✨ Migración completada.');
    process.exit(errors > 0 ? 1 : 0);
};

migrate().catch(err => {
    console.error('Error fatal en migración:', err);
    process.exit(1);
});
