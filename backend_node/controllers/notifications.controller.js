const pool = require('../config/db');

exports.list = async (req, res) => {
    try {
        const [notifications] = await pool.execute(
            "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50", 
            [req.user.user_id]
        );
        res.status(200).json({ success: true, message: "", data: notifications });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

exports.create = async (req, res) => {
    try {
        const { userId, message = '', title = 'Notificación' } = req.body;
        
        if (!userId) {
            return res.status(400).json({ success: false, message: "Falta destinatario.", data: null });
        }

        const fullMessage = `[${title}] ${message}`;

        await pool.execute(
            "INSERT INTO notifications (user_id, message, type) VALUES (?, ?, 'info')",
            [userId, fullMessage]
        );
        
        res.status(201).json({ success: true, message: "Notificación enviada.", data: null });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};
