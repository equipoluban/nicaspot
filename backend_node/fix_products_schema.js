const pool = require('./config/db');

const fixProducts = async () => {
    try {
        void('Modificando tabla products para permitir category_id NULL y soportar campos...');
        const queries = [
            "ALTER TABLE products MODIFY COLUMN category_id INT NULL;",
            "ALTER TABLE products MODIFY COLUMN description TEXT NULL;",
            "ALTER TABLE products MODIFY COLUMN original_price DECIMAL(10,2) NULL;",
            "ALTER TABLE products MODIFY COLUMN offer_price DECIMAL(10,2) NULL;",
            "ALTER TABLE products MODIFY COLUMN image_url TEXT NULL;",
            "ALTER TABLE products MODIFY COLUMN stock INT NULL DEFAULT 0;"
        ];

        for (const q of queries) {
            try {
                await pool.query(q);
                void(`Éxito: ${q}`);
            } catch (err) {
                console.warn(`Aviso en ${q}:`, err.message);
            }
        }
        void('¡Tabla products actualizada con éxito!');
        process.exit(0);
    } catch (err) {
        console.error('Error general:', err);
        process.exit(1);
    }
};

fixProducts();
