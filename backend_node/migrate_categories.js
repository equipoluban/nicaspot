const pool = require('./config/db');

async function migrateCategories() {
    try {
        void("Migrando tabla categories...");

        // Check columns in categories table
        const [columns] = await pool.query("DESCRIBE categories");
        const columnNames = columns.map(c => c.Field);

        if (!columnNames.includes('user_id')) {
            void("Agregando columna user_id a categories...");
            await pool.query("ALTER TABLE categories ADD COLUMN user_id INT NULL AFTER id");
        }

        // Alter catalog_id to be NULLABLE if it's currently NOT NULL
        try {
            void("Modificando catalog_id a NULLABLE...");
            await pool.query("ALTER TABLE categories MODIFY COLUMN catalog_id INT NULL");
        } catch (e) {
            void("Nota sobre catalog_id:", e.message);
        }

        if (!columnNames.includes('slug')) {
            void("Agregando columna slug a categories...");
            await pool.query("ALTER TABLE categories ADD COLUMN slug VARCHAR(150) NULL AFTER name");
        }

        if (!columnNames.includes('description')) {
            void("Agregando columna description a categories...");
            await pool.query("ALTER TABLE categories ADD COLUMN description TEXT NULL AFTER slug");
        }

        if (!columnNames.includes('image_url')) {
            void("Agregando columna image_url a categories...");
            await pool.query("ALTER TABLE categories ADD COLUMN image_url VARCHAR(500) NULL AFTER description");
        }

        // Add index on user_id if not exists
        try {
            await pool.query("CREATE INDEX idx_categories_user_id ON categories(user_id)");
            void("Índice idx_categories_user_id creado.");
        } catch (e) {
            // Index might already exist
        }

        void("✓ Migración de categories completada exitosamente.");
        const [updatedColumns] = await pool.query("DESCRIBE categories");
        void("Nueva estructura de categories:", updatedColumns);
    } catch (error) {
        console.error("Error durante la migración:", error);
    } finally {
        process.exit(0);
    }
}

migrateCategories();
