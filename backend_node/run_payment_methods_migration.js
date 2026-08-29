const pool = require('./config/db');

async function runMigration() {
    console.log('🚀 Iniciando migración de Métodos de Pago y Tablas de Facturación...');

    try {
        // 1. Crear tabla payment_methods
        await pool.query(`
            CREATE TABLE IF NOT EXISTS payment_methods (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                card_brand VARCHAR(50) NOT NULL,
                last4 VARCHAR(4) NOT NULL,
                cardholder_name VARCHAR(150) NOT NULL,
                exp_month INT NOT NULL,
                exp_year INT NOT NULL,
                is_default BOOLEAN DEFAULT FALSE,
                payment_token VARCHAR(255) NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
        `);
        console.log('✅ Tabla payment_methods creada o verificada con éxito.');

        // 2. Modificar tabla users para agregar columnas si no existen
        const userCols = [
            "ALTER TABLE users ADD COLUMN next_billing_date TIMESTAMP NULL;",
            "ALTER TABLE users ADD COLUMN billing_cycle VARCHAR(50) DEFAULT 'monthly';",
            "ALTER TABLE users ADD COLUMN default_payment_method_id INT NULL;"
        ];

        for (const sql of userCols) {
            try {
                await pool.query(sql);
                console.log(`✅ Columna agregada a users: ${sql}`);
            } catch (err) {
                if (err.code === 'ER_DUP_FIELDNAME') {
                    // Columna ya existe
                } else {
                    console.warn(`Aviso en users:`, err.message);
                }
            }
        }

        // 3. Modificar tabla invoices para detalles de tarjeta
        const invoiceCols = [
            "ALTER TABLE invoices ADD COLUMN card_last4 VARCHAR(4) NULL;",
            "ALTER TABLE invoices ADD COLUMN card_brand VARCHAR(50) NULL;"
        ];

        for (const sql of invoiceCols) {
            try {
                await pool.query(sql);
                console.log(`✅ Columna agregada a invoices: ${sql}`);
            } catch (err) {
                if (err.code === 'ER_DUP_FIELDNAME') {
                    // Columna ya existe
                } else {
                    console.warn(`Aviso en invoices:`, err.message);
                }
            }
        }

        console.log('🎉 Migración de Métodos de Pago completada exitosamente.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error en la migración:', error);
        process.exit(1);
    }
}

runMigration();
