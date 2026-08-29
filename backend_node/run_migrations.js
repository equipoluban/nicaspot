const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 3308,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'nicaspot_db',
    multipleStatements: true
});

const migrate = async () => {
    try {
        console.log('Iniciando consolidación de esquema (schema_updates y update_schema)...');

        // Renombrar title a name si es necesario
        try {
            await pool.query("ALTER TABLE catalogs CHANGE COLUMN title name VARCHAR(255) NOT NULL;");
            console.log("Columna title renombrada a name.");
        } catch (e) {
            console.log("La columna title ya fue renombrada o no existe.");
        }

        const alterColumns = [
            "ALTER TABLE catalogs ADD COLUMN layout_data JSON;",
            "ALTER TABLE catalogs ADD COLUMN uuid VARCHAR(36) UNIQUE;",
            "ALTER TABLE catalogs ADD COLUMN slug VARCHAR(255) UNIQUE;",
            "ALTER TABLE catalogs ADD COLUMN global_styles JSON;",
            "ALTER TABLE catalogs ADD COLUMN status ENUM('draft', 'scheduled', 'published', 'archived') DEFAULT 'draft';",
            "ALTER TABLE catalogs ADD COLUMN scheduled_at TIMESTAMP NULL;",
            "ALTER TABLE catalogs ADD COLUMN published_at TIMESTAMP NULL;",
            "ALTER TABLE catalogs ADD COLUMN views INT DEFAULT 0;",
            "ALTER TABLE catalogs ADD COLUMN is_template BOOLEAN DEFAULT FALSE;",
            "ALTER TABLE catalogs ADD COLUMN template_category VARCHAR(100);",
            "ALTER TABLE catalogs ADD COLUMN theme_id INT DEFAULT NULL;",
            "ALTER TABLE users ADD COLUMN auth_provider VARCHAR(50) DEFAULT 'email';",
            "ALTER TABLE users ADD COLUMN auth_provider_id VARCHAR(255) NULL;"
        ];

        for (const query of alterColumns) {
            try {
                await pool.query(query);
                console.log(`Ejecutado: ${query}`);
            } catch (err) {
                if (err.code === 'ER_DUP_FIELDNAME') {
                    console.log(`Columna ya existe, ignorando: ${query}`);
                } else {
                    console.error(`Error en: ${query} - ${err.message}`);
                }
            }
        }

        // Generate UUIDs for existing nulls
        try {
            await pool.query("UPDATE catalogs SET uuid = UUID() WHERE uuid IS NULL;");
        } catch(e) {}

        const createTables = `
            CREATE TABLE IF NOT EXISTS themes (
              id INT AUTO_INCREMENT PRIMARY KEY,
              user_id INT DEFAULT NULL,
              name VARCHAR(255) NOT NULL,
              theme_data JSON NOT NULL,
              is_predefined BOOLEAN DEFAULT FALSE,
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
            );

            CREATE TABLE IF NOT EXISTS catalog_versions (
              id INT AUTO_INCREMENT PRIMARY KEY,
              catalog_id INT NOT NULL,
              version_number INT NOT NULL,
              layout_data JSON NOT NULL,
              global_styles JSON,
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (catalog_id) REFERENCES catalogs(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS block_templates (
              id INT AUTO_INCREMENT PRIMARY KEY,
              user_id INT NOT NULL,
              name VARCHAR(255) NOT NULL,
              block_data JSON NOT NULL,
              category VARCHAR(100),
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS catalog_product_selections (
              id INT AUTO_INCREMENT PRIMARY KEY,
              catalog_id INT NOT NULL,
              product_id INT NOT NULL,
              sort_order INT DEFAULT 0,
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (catalog_id) REFERENCES catalogs(id) ON DELETE CASCADE,
              FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
              UNIQUE KEY unique_selection (catalog_id, product_id)
            );

            CREATE TABLE IF NOT EXISTS media (
              id INT AUTO_INCREMENT PRIMARY KEY,
              user_id INT NOT NULL,
              filename VARCHAR(255) NOT NULL,
              original_name VARCHAR(255) NOT NULL,
              file_path VARCHAR(500) NOT NULL,
              thumbnail_path VARCHAR(500),
              medium_path VARCHAR(500),
              file_size INT,
              mime_type VARCHAR(100),
              alt_text VARCHAR(255),
              uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
        `;

        try {
            await pool.query(createTables);
            console.log("Tablas adicionales creadas exitosamente.");
        } catch (e) {
            console.error("Error creando tablas:", e.message);
        }

        console.log('Migración consolidada terminada.');
    } catch (e) {
        console.error('Error general:', e);
    } finally {
        process.exit();
    }
};

migrate();
