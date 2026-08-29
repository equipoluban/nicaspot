const pool = require('./config/db');

const migrate = async () => {
    try {
        void('Iniciando creación de tabla html_templates...');

        const createTableQuery = `
            CREATE TABLE IF NOT EXISTS html_templates (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                category VARCHAR(255) DEFAULT 'Catálogos y productos',
                is_premium BOOLEAN DEFAULT FALSE,
                thumbnail_url VARCHAR(255),
                html_content LONGTEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        
        await pool.query(createTableQuery);
        void('Tabla html_templates creada o ya existente.');

        const alterStatements = [
            "ALTER TABLE catalogs ADD COLUMN html_template_id INT DEFAULT NULL;",
            "ALTER TABLE catalogs ADD CONSTRAINT fk_html_template FOREIGN KEY (html_template_id) REFERENCES html_templates(id) ON DELETE SET NULL;"
        ];
        
        for (const query of alterStatements) {
            try {
                await pool.query(query);
                void(`Ejecutado con éxito: ${query}`);
            } catch (err) {
                if (err.code === 'ER_DUP_FIELDNAME' || err.code === 'ER_DUP_KEYNAME') {
                    void(`Columna o llave ya existe, ignorando: ${query}`);
                } else {
                    console.error(`Error ejecutando ${query}:`, err.message);
                }
            }
        }

        void('Migración completada exitosamente.');
    } catch (error) {
        console.error('Error general:', error);
    } finally {
        process.exit();
    }
};

migrate();
