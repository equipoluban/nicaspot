const pool = require('./config/db');

async function migrate() {
    try {
        console.log("Starting migration...");
        // Añadir review_status (ENUM) y review_comments (TEXT)
        // Set existing catalogs to 'approved' by default so we don't break existing ones
        await pool.execute(`
            ALTER TABLE catalogs 
            ADD COLUMN review_status ENUM('pending_review', 'approved', 'needs_correction', 'rejected') DEFAULT 'approved' AFTER status,
            ADD COLUMN review_comments TEXT DEFAULT NULL AFTER review_status
        `);
        console.log("✅ Columnas agregadas exitosamente a la tabla catalogs.");
    } catch (error) {
        if (error.code === 'ER_DUP_FIELDNAME') {
            console.log("⚠️ Las columnas ya existen, saltando migración.");
        } else {
            console.error("❌ Error en la migración:", error);
        }
    } finally {
        pool.end();
    }
}

migrate();
