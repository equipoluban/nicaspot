/**
 * Diagnóstico: Muestra todas las columnas de la tabla catalogs
 */
const pool = require('./config/db');

(async () => {
    try {
        const [cols] = await pool.query("SHOW COLUMNS FROM catalogs");
        console.log('\n📋 Columnas de la tabla catalogs:');
        cols.forEach(c => console.log(`  - ${c.Field} [${c.Type}] ${c.Null === 'YES' ? 'NULL' : 'NOT NULL'} default=${c.Default ?? 'none'}`));
    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        process.exit();
    }
})();
