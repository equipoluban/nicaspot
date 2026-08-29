const pool = require('./config/db');

async function createTable() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS platform_settings (
                id INT AUTO_INCREMENT PRIMARY KEY,
                setting_key VARCHAR(100) NOT NULL UNIQUE,
                setting_value TEXT NOT NULL,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
        console.log("Tabla platform_settings creada (o ya existía).");

        // Insert initial values for paypal and subscription plans
        await pool.query(`
            INSERT IGNORE INTO platform_settings (setting_key, setting_value) 
            VALUES 
                ('paypal_client_id', ''), 
                ('paypal_secret_key', ''),
                ('paypal_mode', 'sandbox'),
                ('paypal_plan_pro_monthly', ''),
                ('paypal_plan_pro_annual', ''),
                ('paypal_plan_enterprise_monthly', ''),
                ('paypal_plan_enterprise_annual', '')
        `);
        console.log("Valores iniciales insertados.");
        
    } catch (error) {
        console.error("Error creating table:", error);
    } finally {
        process.exit();
    }
}

createTable();
