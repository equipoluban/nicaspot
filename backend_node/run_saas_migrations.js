const pool = require('./config/db');

const migrate = async () => {
    try {
        void('Iniciando migraciones SAAS...');

        // 1. Modificar tabla users
        const alterStatements = [
            "ALTER TABLE users ADD COLUMN plan_id VARCHAR(50) DEFAULT 'free';",
            "ALTER TABLE users ADD COLUMN subscription_status VARCHAR(50) DEFAULT 'active';",
            "ALTER TABLE users ADD COLUMN paypal_subscription_id VARCHAR(100) NULL;",
            "ALTER TABLE users ADD COLUMN subscription_expires_at TIMESTAMP NULL;"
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

        // 2. Crear tablas nuevas
        const createStatements = [
            `CREATE TABLE IF NOT EXISTS return_policies (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                policy_text TEXT NOT NULL,
                days_allowed INT DEFAULT 30,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                UNIQUE KEY unique_user_policy (user_id)
            );`,
            `CREATE TABLE IF NOT EXISTS returns (
                id INT AUTO_INCREMENT PRIMARY KEY,
                order_id INT NOT NULL,
                user_id INT NOT NULL,
                customer_name VARCHAR(255),
                reason TEXT NOT NULL,
                status ENUM('pending', 'approved', 'rejected', 'refunded') DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );`
        ];

        for (const query of createStatements) {
            try {
                await pool.query(query);
                void(`Tabla creada o verificada con éxito.`);
            } catch (err) {
                console.error(`Error creando tabla:`, err.message);
                console.error(query);
            }
        }

        void('Migraciones SAAS completadas exitosamente.');
    } catch (error) {
        console.error('Error general en migraciones SAAS:', error);
    } finally {
        process.exit();
    }
};

migrate();
