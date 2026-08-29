const pool = require('./config/db');

async function migrate() {
    try {
        console.log("Starting migration for error_logs...");
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS error_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NULL,
                catalog_id INT NULL,
                error_message TEXT NOT NULL,
                stack_trace TEXT NULL,
                source ENUM('frontend', 'backend') NOT NULL,
                url VARCHAR(255) NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `);
        console.log("✅ Tabla error_logs creada exitosamente.");
    } catch (error) {
        console.error("❌ Error en la migración:", error);
    } finally {
        pool.end();
    }
}

migrate();
