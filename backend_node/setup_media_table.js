const pool = require('./config/db');

async function checkAndSetupMedia() {
    try {
        void("Comprobando tabla media...");
        await pool.query(`
            CREATE TABLE IF NOT EXISTS media (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                filename VARCHAR(255) NULL,
                original_name VARCHAR(255) NULL,
                file_path VARCHAR(500) NOT NULL,
                medium_path VARCHAR(500) NULL,
                thumbnail_path VARCHAR(500) NULL,
                file_size INT DEFAULT 0,
                mime_type VARCHAR(100) NULL,
                alt_text VARCHAR(255) NULL,
                category VARCHAR(50) DEFAULT 'general',
                uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_media_user (user_id),
                INDEX idx_media_category (category)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);
        void("✓ Tabla media lista.");
        const [cols] = await pool.query("DESCRIBE media");
        void("Columnas:", cols.map(c => c.Field));
    } catch (e) {
        console.error("Error comprobando media:", e);
    } finally {
        process.exit(0);
    }
}

checkAndSetupMedia();
