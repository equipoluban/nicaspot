const pool = require('./config/db');

const templateImages = {
    'Boutique Minimalista': 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=400',
    'Tech & Gadgets (Dark)': 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&q=80&w=400',
    'Zapatería Urbana': 'https://images.unsplash.com/photo-1552346154-21d32810baa3?auto=format&fit=crop&q=80&w=400',
    'Restaurante Gourmet': 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&q=80&w=400',
    'Joyería Elegante': 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&q=80&w=400',
    'Barbería Vintage': 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=400',
    'Ropa Deportiva': 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&q=80&w=400',
    'Cosmética Natural': 'https://images.unsplash.com/photo-1596462502278-27bf85033e5a?auto=format&fit=crop&q=80&w=400',
    'Muebles Modernos': 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=400',
    'Mascotas Felices': 'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&q=80&w=400'
};

const update = async () => {
    try {
        console.log('Fetching templates to update thumbnails...');
        const [rows] = await pool.query('SELECT id, name FROM html_templates');
        
        for (const row of rows) {
            const mainImage = templateImages[row.name] || 'https://images.unsplash.com/photo-1552346154-21d32810baa3?auto=format&fit=crop&q=80&w=400';
            await pool.query('UPDATE html_templates SET thumbnail_url = ? WHERE id = ?', [mainImage, row.id]);
            console.log(`Updated thumbnail for ${row.name}`);
        }
        
        console.log('All thumbnails updated successfully!');
    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit();
    }
};

update();
