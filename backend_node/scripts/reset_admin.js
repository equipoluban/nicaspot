const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
require('dotenv').config();

async function resetAdmin() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST || '127.0.0.1',
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        const hashedPassword = await bcrypt.hash('admin123', 10);
        
        // Verificar si la columna se llama password o password_hash
        const [columns] = await pool.query("SHOW COLUMNS FROM users");
        const hasPassword = columns.some(c => c.Field === 'password');
        const passCol = hasPassword ? 'password' : 'password_hash';

        const [users] = await pool.query("SELECT * FROM users WHERE email = 'admin@nicaspot.com'");
        if (users.length > 0) {
            await pool.query(`UPDATE users SET ${passCol} = ?, role = 'admin' WHERE email = 'admin@nicaspot.com'`, [hashedPassword]);
            console.log('Contraseña de admin actualizada correctamente.');
        } else {
            await pool.query(`INSERT INTO users (name, email, ${passCol}, role, status, auth_provider) VALUES (?, ?, ?, ?, ?, ?)`, 
                ['Administrador Principal', 'admin@nicaspot.com', hashedPassword, 'admin', 'active', 'email']
            );
            console.log('Admin creado correctamente.');
        }
    } catch (e) {
        console.error(e);
    } finally {
        await pool.end();
    }
}
resetAdmin();
