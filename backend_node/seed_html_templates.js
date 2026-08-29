const pool = require('./config/db');
const fs = require('fs');

const seed = async () => {
    try {
        void('Insertando plantillas HTML...');
        
        const path = '../extracted_templates.json';
        const data = JSON.parse(fs.readFileSync(path, 'utf8'));

        for (const t of data) {
            const name = t.name;
            const category = 'Catálogos y productos';
            const is_premium = true;
            const thumbnail_url = name.includes('Dark') || name.includes('Vintage') || name.includes('Deportiva') || name.includes('Mascotas')
              ? `https://placehold.co/400x300/1e1e1e/00d4ff?text=${encodeURIComponent(name)}`
              : `https://placehold.co/400x300/f0f3ff/00174d?text=${encodeURIComponent(name)}`;
            const html_content = t.html;

            // Check if exists
            const [rows] = await pool.query('SELECT id FROM html_templates WHERE name = ?', [name]);
            if (rows.length === 0) {
                await pool.query(
                    'INSERT INTO html_templates (name, category, is_premium, thumbnail_url, html_content) VALUES (?, ?, ?, ?, ?)',
                    [name, category, is_premium, thumbnail_url, html_content]
                );
                void(`Insertada plantilla: ${name}`);
            } else {
                await pool.query(
                    'UPDATE html_templates SET html_content = ?, is_premium = ?, thumbnail_url = ?, category = ? WHERE name = ?',
                    [html_content, is_premium, thumbnail_url, category, name]
                );
                void(`La plantilla ${name} ya existe. Actualizada.`);
            }
        }

        void('Seeding completado.');
    } catch (error) {
        console.error('Error general:', error);
    } finally {
        process.exit();
    }
};

seed();
