const BaseTenantModel = require('./BaseTenantModel');

class UserModel extends BaseTenantModel {
    constructor(pool) {
        super('users', pool);
    }

    async findByEmail(email) {
        const [rows] = await this.execute("SELECT * FROM users WHERE email = ?", [email]);
        return rows[0] || null;
    }
    
    async findByEmailWithPassword(email) {
        const [rows] = await this.execute("SELECT id, name, email, password_hash, role, status FROM users WHERE email = ?", [email]);
        return rows[0] || null;
    }

    async updateAuthToken(id, token) {
        await this.execute("UPDATE users SET auth_token = ? WHERE id = ?", [token, id]);
    }

    async updateProfileImage(id, photoUrl) {
        await this.execute("UPDATE users SET profile_image_url = ? WHERE id = ?", [photoUrl, id]);
    }

    async clearDeletionSchedule(id) {
        await this.execute("UPDATE users SET status = 'active', deletion_scheduled_at = NULL WHERE id = ?", [id]);
    }

    async register(name, email, hashedPassword, role, status, authProvider = 'email') {
        const [result] = await this.execute(
            "INSERT INTO users (name, email, password_hash, role, status, auth_provider) VALUES (?, ?, ?, ?, ?, ?)",
            [name, email, hashedPassword, role, status, authProvider]
        );
        return result.insertId;
    }
}

module.exports = UserModel;
