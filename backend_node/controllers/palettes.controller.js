const pool = require('../config/db');

exports.list = async (req, res) => {
    try {
        const [palettes] = await pool.execute("SELECT * FROM palettes WHERE user_id = ? ORDER BY created_at DESC", [req.user.user_id]);
        
        const normalizedPalettes = palettes.map(p => ({
            id: p.id,
            name: p.name,
            colors: [
                p.primary_color,
                p.secondary_color,
                p.background_color,
                p.text_color
            ]
        }));

        res.status(200).json({ success: true, message: "", data: normalizedPalettes });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

exports.create = async (req, res) => {
    try {
        const { name = 'Mi Paleta', colors = ['#000000', '#ffffff', '#f4f4f4', '#333333'] } = req.body;
        
        const c1 = colors[0] || '#000000';
        const c2 = colors[1] || '#ffffff';
        const c3 = colors[2] || '#f4f4f4';
        const c4 = colors[3] || '#333333';

        const [result] = await pool.execute(
            "INSERT INTO palettes (user_id, name, primary_color, secondary_color, background_color, text_color) VALUES (?, ?, ?, ?, ?, ?)",
            [req.user.user_id, name, c1, c2, c3, c4]
        );
        
        res.status(201).json({ success: true, message: "Paleta creada exitosamente.", data: { id: result.insertId } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};
