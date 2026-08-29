const pool = require('./config/db');

(async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS purchased_domains (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                domain VARCHAR(255) NOT NULL,
                provider VARCHAR(100) DEFAULT 'NicaSpot Domains',
                catalog_id INT NULL,
                auto_renew TINYINT(1) DEFAULT 1,
                purchased_at DATETIME DEFAULT NOW(),
                expires_at DATETIME NULL,
                INDEX idx_user_id (user_id),
                INDEX idx_catalog_id (catalog_id)
            )
        `);
        console.log('Tabla purchased_domains lista.');
    } catch (e) {
        if (e.code === 'ER_TABLE_EXISTS_ERROR') {
            console.log('Tabla purchased_domains ya existe.');
        } else {
            console.error('Error:', e.message);
        }
    }
    process.exit();
})();
