const pool = require('./config/db');

const migrate = async () => {
    try {
        void('Iniciando migraciones de E-commerce...');

        // 1. Modificar tabla products (Ignoramos errores si las columnas ya existen)
        const alterStatements = [
            "ALTER TABLE products ADD COLUMN sku VARCHAR(100) UNIQUE;",
            "ALTER TABLE products ADD COLUMN stock INT DEFAULT 0;",
            "ALTER TABLE products ADD COLUMN min_stock INT DEFAULT 0;",
            "ALTER TABLE products ADD COLUMN weight DECIMAL(10,2);",
            "ALTER TABLE products ADD COLUMN dimensions VARCHAR(100);",
            "ALTER TABLE products ADD COLUMN is_physical BOOLEAN DEFAULT TRUE;",
            "ALTER TABLE products ADD COLUMN allow_backorder BOOLEAN DEFAULT FALSE;",
            "ALTER TABLE products ADD COLUMN views INT DEFAULT 0;",
            "ALTER TABLE products ADD COLUMN sales INT DEFAULT 0;"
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
            `CREATE TABLE IF NOT EXISTS product_variants (
                id INT AUTO_INCREMENT PRIMARY KEY,
                product_id INT NOT NULL,
                name VARCHAR(255) NOT NULL,
                sku VARCHAR(100),
                price DECIMAL(10,2),
                stock INT DEFAULT 0,
                image_id INT,
                attributes JSON,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
            );`,
            `CREATE TABLE IF NOT EXISTS categories (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                slug VARCHAR(255) UNIQUE NOT NULL,
                description TEXT,
                parent_id INT,
                image_id INT,
                sort_order INT DEFAULT 0,
                is_active BOOLEAN DEFAULT TRUE,
                FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE CASCADE
            );`,
            `CREATE TABLE IF NOT EXISTS product_tags (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                slug VARCHAR(255) UNIQUE NOT NULL
            );`,
            `CREATE TABLE IF NOT EXISTS product_tag_relations (
                product_id INT NOT NULL,
                tag_id INT NOT NULL,
                PRIMARY KEY (product_id, tag_id),
                FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
                FOREIGN KEY (tag_id) REFERENCES product_tags(id) ON DELETE CASCADE
            );`,
            `CREATE TABLE IF NOT EXISTS stock_movements (
                id INT AUTO_INCREMENT PRIMARY KEY,
                product_id INT NOT NULL,
                variant_id INT NULL,
                quantity INT NOT NULL,
                type ENUM('purchase', 'sale', 'return', 'adjustment') NOT NULL,
                reference VARCHAR(100),
                notes TEXT,
                created_by INT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
                FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE CASCADE
            );`,
            `CREATE TABLE IF NOT EXISTS orders (
                id INT AUTO_INCREMENT PRIMARY KEY,
                order_number VARCHAR(50) UNIQUE NOT NULL,
                customer_name VARCHAR(255) NOT NULL,
                customer_phone VARCHAR(50) NOT NULL,
                customer_email VARCHAR(255),
                customer_address TEXT,
                notes TEXT,
                items JSON NOT NULL,
                subtotal DECIMAL(10,2) NOT NULL,
                total DECIMAL(10,2) NOT NULL,
                status ENUM('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
                payment_method ENUM('whatsapp', 'cash', 'transfer', 'card') DEFAULT 'whatsapp',
                whatsapp_message TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            );`,
            `CREATE TABLE IF NOT EXISTS store_settings (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                settings JSON NOT NULL,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                UNIQUE KEY unique_user_settings (user_id)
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

        void('Migraciones completadas exitosamente.');
    } catch (error) {
        console.error('Error general en migraciones:', error);
    } finally {
        process.exit();
    }
};

migrate();
