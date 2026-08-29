const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Obtener todas las categorías
router.get('/categories', async (req, res) => {
    try {
        const [categories] = await pool.execute('SELECT * FROM blog_categories ORDER BY name ASC');
        res.json({ success: true, data: categories });
    } catch (error) {
        console.error('Error fetching blog categories:', error);
        res.status(500).json({ success: false, message: 'Error en el servidor' });
    }
});

// Obtener todos los posts publicados (opcional: filtrar por categoría)
router.get('/posts', async (req, res) => {
    try {
        const { category_slug } = req.query;
        let query = `
            SELECT p.id, p.title, p.slug, p.excerpt, p.cover_image, p.created_at, 
                   c.name as category_name, c.slug as category_slug
            FROM blog_posts p
            LEFT JOIN blog_categories c ON p.category_id = c.id
            WHERE p.is_published = TRUE
        `;
        const params = [];

        if (category_slug) {
            query += ' AND c.slug = ?';
            params.push(category_slug);
        }

        query += ' ORDER BY p.created_at DESC';

        const [posts] = await pool.execute(query, params);
        res.json({ success: true, data: posts });
    } catch (error) {
        console.error('Error fetching blog posts:', error);
        res.status(500).json({ success: false, message: 'Error en el servidor' });
    }
});

// Obtener un post por slug
router.get('/posts/:slug', async (req, res) => {
    try {
        const [posts] = await pool.execute(`
            SELECT p.*, c.name as category_name, c.slug as category_slug
            FROM blog_posts p
            LEFT JOIN blog_categories c ON p.category_id = c.id
            WHERE p.slug = ? AND p.is_published = TRUE
        `, [req.params.slug]);

        if (posts.length === 0) {
            return res.status(404).json({ success: false, message: 'Post no encontrado' });
        }

        res.json({ success: true, data: posts[0] });
    } catch (error) {
        console.error('Error fetching blog post:', error);
        res.status(500).json({ success: false, message: 'Error en el servidor' });
    }
});

module.exports = router;
