const pool = require('../config/db');

exports.listTemplates = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT id, name, category, is_premium, thumbnail_url, html_content, created_at FROM html_templates ORDER BY created_at ASC');
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error al obtener plantillas HTML' });
    }
};

exports.getTemplateById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM html_templates WHERE id = ?', [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Plantilla no encontrada' });
        }
        
        res.status(200).json({ success: true, data: rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error al obtener la plantilla' });
    }
};
