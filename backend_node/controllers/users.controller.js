const pool = require('../config/db');
const bcrypt = require('bcrypt');

exports.list = async (req, res) => {
    try {
        const [users] = await pool.execute(
            "SELECT id, name, email, phone, role, status, profile_image_url as profileImageUrl, subscription, subscription_history as subscriptionHistory, created_at FROM users"
        );
        
        users.forEach(u => {
            u.subscription = u.subscription ? JSON.parse(u.subscription) : null;
            u.subscriptionHistory = u.subscriptionHistory ? JSON.parse(u.subscriptionHistory) : [];
        });

        res.status(200).json({ success: true, message: "", data: users });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error al obtener usuarios.", data: null });
    }
};

exports.me = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            "SELECT id, name, email, phone, role, status, profile_image_url as profileImageUrl, subscription, subscription_history as subscriptionHistory, created_at FROM users WHERE id = ?",
            [req.user.user_id]
        );
        
        if (rows.length > 0) {
            const user = rows[0];
            user.subscription = user.subscription ? JSON.parse(user.subscription) : null;
            user.subscriptionHistory = user.subscriptionHistory ? JSON.parse(user.subscriptionHistory) : [];
            res.status(200).json({ success: true, message: "", data: user });
        } else {
            res.status(404).json({ success: false, message: "Usuario no encontrado.", data: null });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        
        const [rows] = await pool.execute("SELECT password_hash FROM users WHERE id = ?", [req.user.user_id]);
        if (rows.length === 0) return res.status(404).json({ success: false, message: "Usuario no encontrado.", data: null });
        
        const user = rows[0];
        
        if (await bcrypt.compare(currentPassword, user.password_hash)) {
            const newHash = await bcrypt.hash(newPassword, 10);
            await pool.execute("UPDATE users SET password_hash = ? WHERE id = ?", [newHash, req.user.user_id]);
            res.status(200).json({ success: true, message: "Contraseña actualizada correctamente.", data: null });
        } else {
            res.status(401).json({ success: false, message: "Contraseña actual incorrecta.", data: null });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

exports.create = async (req, res) => {
    try {
        const { name, email, password, role = 'customer', phone = '', profileImageUrl = null } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: "Datos insuficientes.", data: null });
        }

        const hash = await bcrypt.hash(password, 10);

        try {
            const [result] = await pool.execute(
                "INSERT INTO users (name, email, password_hash, phone, role, profile_image_url) VALUES (?, ?, ?, ?, ?, ?)",
                [name, email, hash, phone, role, profileImageUrl]
            );
            res.status(201).json({ success: true, message: "Usuario creado exitosamente.", data: { id: result.insertId } });
        } catch (dbError) {
            if (dbError.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: "El email ya existe.", data: null });
            throw dbError;
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

exports.update = async (req, res) => {
    try {
        let target_user_id = req.params.id;
        
        if (req.user.user_id != target_user_id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: "No puedes modificar este usuario.", data: null });
        }

        const { name, email, phone, role, status, profileImageUrl } = req.body;
        
        let fields = [];
        let params = [];

        if (name) { fields.push("name = ?"); params.push(name); }
        if (email) { fields.push("email = ?"); params.push(email); }
        if (phone !== undefined) { fields.push("phone = ?"); params.push(phone); }
        if (role && req.user.role === 'admin') { fields.push("role = ?"); params.push(role); }
        if (status !== undefined && req.user.role === 'admin') { 
            fields.push("status = ?"); 
            params.push(status === 'suspended' ? 'suspended' : 'active'); 
        }
        if (profileImageUrl !== undefined) { fields.push("profile_image_url = ?"); params.push(profileImageUrl); }

        if (fields.length === 0) return res.status(400).json({ success: false, message: "Nada que actualizar.", data: null });

        params.push(target_user_id);
        
        await pool.execute(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, params);
        res.status(200).json({ success: true, message: "Usuario actualizado.", data: null });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

exports.updateSubscription = async (req, res) => {
    try {
        let target_user_id = req.params.id;
        const { subscription, history } = req.body;

        const expirationDate = subscription.expirationDate ? new Date(subscription.expirationDate) : null;
        let formattedDate = null;
        if (expirationDate && !isNaN(expirationDate)) {
            formattedDate = expirationDate.toISOString().slice(0, 19).replace('T', ' ');
        }

        await pool.execute(
            `UPDATE users SET 
                subscription = ?, 
                subscription_history = ?,
                plan_id = 'pro',
                billing_cycle = 'manual',
                subscription_status = 'active',
                next_billing_date = NULL,
                subscription_expires_at = ?
             WHERE id = ?`,
            [JSON.stringify(subscription), JSON.stringify(history), formattedDate, target_user_id]
        );
        res.status(200).json({ success: true, message: "Suscripción actualizada.", data: null });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

exports.delete = async (req, res) => {
    try {
        let target_user_id = req.params.id;
        
        if (req.user.user_id == target_user_id) {
            return res.status(400).json({ success: false, message: "No puedes eliminarte a ti mismo.", data: null });
        }

        await pool.execute("DELETE FROM users WHERE id = ?", [target_user_id]);
        res.status(200).json({ success: true, message: "Usuario eliminado permanentemente.", data: null });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

exports.scheduleDeletion = async (req, res) => {
    try {
        const userId = req.user.user_id;
        
        await pool.execute(
            "UPDATE users SET status = 'pending_deletion', deletion_scheduled_at = DATE_ADD(NOW(), INTERVAL 7 DAY), subscription_status = 'canceled', plan_id = 'free' WHERE id = ?",
            [userId]
        );
        
        res.status(200).json({ success: true, message: "Cuenta programada para eliminación en 7 días y pagos cancelados." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor." });
    }
};
