const pool = require('./config/db');

async function updateMediaSchema() {
    try {
        const [cols] = await pool.query("DESCRIBE media");
        const colNames = cols.map(c => c.Field);
        if (!colNames.includes('category')) {
            await pool.query("ALTER TABLE media ADD COLUMN category VARCHAR(50) DEFAULT 'general' AFTER alt_text");
            void("Columna category agregada a media.");
        }
        void("✓ Esquema de media actualizado correctamente.");
    } catch (e) {
        console.error("Error actualizando esquema de media:", e);
    } finally {
        process.exit(0);
    }
}

updateMediaSchema();
