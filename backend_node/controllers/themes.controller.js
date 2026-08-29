const pool = require('../config/db');

exports.getThemes = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const [rows] = await pool.query('SELECT * FROM themes WHERE user_id = ? OR is_predefined = TRUE', [userId]);
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error obteniendo temas' });
    }
};

exports.getPredefinedThemes = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM themes WHERE is_predefined = TRUE');
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error obteniendo temas predefinidos' });
    }
};

exports.createTheme = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { name, theme_data } = req.body;
        
        if (!name || !theme_data) {
            return res.status(400).json({ success: false, message: 'Faltan datos obligatorios' });
        }

        const [result] = await pool.execute(
            'INSERT INTO themes (user_id, name, theme_data, is_predefined) VALUES (?, ?, ?, FALSE)',
            [userId, name, JSON.stringify(theme_data)]
        );

        res.status(201).json({ success: true, message: 'Tema creado', data: { id: result.insertId, name, theme_data } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error creando tema' });
    }
};

exports.updateTheme = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.user_id;
        const { name, theme_data } = req.body;

        const [rows] = await pool.execute('SELECT * FROM themes WHERE id = ? AND user_id = ?', [id, userId]);
        if (rows.length === 0) return res.status(404).json({ success: false, message: 'Tema no encontrado o sin acceso' });

        await pool.execute(
            'UPDATE themes SET name = ?, theme_data = ? WHERE id = ?',
            [name || rows[0].name, JSON.stringify(theme_data || rows[0].theme_data), id]
        );

        res.status(200).json({ success: true, message: 'Tema actualizado' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error actualizando tema' });
    }
};

exports.deleteTheme = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.user_id;

        const [result] = await pool.execute('DELETE FROM themes WHERE id = ? AND user_id = ? AND is_predefined = FALSE', [id, userId]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Tema no encontrado, sin acceso o es predefinido' });
        }

        res.status(200).json({ success: true, message: 'Tema eliminado' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error eliminando tema' });
    }
};
