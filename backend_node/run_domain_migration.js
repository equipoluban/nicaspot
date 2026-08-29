const pool = require('./config/db');

const migrate = async () => {
    try {
        void('Iniciando migraciones de dominios...');

        const alterStatements = [
            "ALTER TABLE catalogs ADD COLUMN subdomain VARCHAR(255) UNIQUE;",
            "ALTER TABLE catalogs ADD COLUMN custom_domain VARCHAR(255) UNIQUE;"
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

        void('Migraciones de dominio completadas exitosamente.');
    } catch (error) {
        console.error('Error general en migraciones:', error);
    } finally {
        process.exit();
    }
};

migrate();
