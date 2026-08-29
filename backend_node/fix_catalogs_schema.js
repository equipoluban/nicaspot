const pool = require('./config/db');

const migrate = async () => {
    try {
        void('Iniciando corrección de esquema de catálogos...');

        const alterStatements = [
            "ALTER TABLE catalogs ADD COLUMN phone VARCHAR(50);",
            "ALTER TABLE catalogs ADD COLUMN description TEXT;",
            "ALTER TABLE catalogs ADD COLUMN cover_image_url VARCHAR(255);",
            "ALTER TABLE catalogs ADD COLUMN logo_url VARCHAR(255);",
            "ALTER TABLE catalogs ADD COLUMN palette_id INT;",
            "ALTER TABLE catalogs ADD COLUMN is_template BOOLEAN DEFAULT FALSE;",
            "ALTER TABLE catalogs ADD COLUMN template_category VARCHAR(100);"
        ];
        
        for (const query of alterStatements) {
            try {
                await pool.query(query);
                void(`Ejecutado con éxito: ${query}`);
            } catch (err) {
                if (err.code === 'ER_DUP_FIELDNAME') {
                    void(`Columna ya existe, ignorando: ${query}`);
                } else {
                    console.error(`Error ejecutando ${query}:`, err.message);
                }
            }
        }

        void('Corrección completada exitosamente.');
    } catch (error) {
        console.error('Error general:', error);
    } finally {
        process.exit();
    }
};

migrate();
