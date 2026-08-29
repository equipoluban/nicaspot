const pool = require('./config/db');

const migrate = async () => {
    try {
        void('Iniciando migraciones SAAS FASE 2...');

        // 1. Modificar tabla users
        const alterStatements = [
            "ALTER TABLE users ADD COLUMN billing_cycle VARCHAR(50) DEFAULT 'monthly';"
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

        // 2. Crear tabla invoices
        const createStatements = [
            `CREATE TABLE IF NOT EXISTS invoices (
                id INT AUTO_INCREMENT PRIMARY KEY,
                invoice_number VARCHAR(100) UNIQUE NOT NULL,
                user_id INT NOT NULL,
                amount DECIMAL(10,2) NOT NULL,
                plan_id VARCHAR(50) NOT NULL,
                billing_cycle VARCHAR(50) NOT NULL,
                description TEXT,
                status VARCHAR(50) DEFAULT 'paid',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );`
        ];

        for (const query of createStatements) {
            try {
                await pool.query(query);
                void(`Tabla invoices creada o verificada con éxito.`);
            } catch (err) {
                console.error(`Error creando tabla invoices:`, err.message);
            }
        }

        void('Migraciones SAAS FASE 2 completadas exitosamente.');
    } catch (error) {
        console.error('Error general en migraciones SAAS FASE 2:', error);
    } finally {
        process.exit();
    }
};

migrate();
