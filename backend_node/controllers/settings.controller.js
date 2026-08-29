const pool = require('../config/db');

// En un entorno multi-tenant real, usaríamos req.user.id. 
// Por ahora, para simplificar en este proyecto mono-usuario o de un solo catálogo maestro, usaremos un user_id = 1 fijo.
const DEFAULT_USER_ID = 1;

const DEFAULT_SETTINGS = {
    store: {
        phone: "+50580000000",
        email: "ventas@mitienda.com",
        address: "Managua, Nicaragua",
        currency: "C$",
        currency_symbol: "C$",
    },
    whatsapp: {
        enabled: true,
        default_message: "Hola, quiero realizar el siguiente pedido:"
    },
    stock: {
        show_in_stock: true,
        allow_backorder: false,
    }
};

exports.getSettings = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT settings FROM store_settings WHERE user_id = ?', [DEFAULT_USER_ID]);
        if (rows.length === 0) {
            return res.json({ success: true, data: DEFAULT_SETTINGS });
        }
        
        let settings = rows[0].settings;
        if (typeof settings === 'string') {
            settings = JSON.parse(settings);
        }
        
        res.json({ success: true, data: settings });
    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({ success: false, message: 'Error del servidor' });
    }
};

exports.updateSettings = async (req, res) => {
    try {
        const newSettings = req.body;
        
        // Upsert logic (Insert or Update if exists using UNIQUE key)
        const query = `
            INSERT INTO store_settings (user_id, settings) 
            VALUES (?, ?) 
            ON DUPLICATE KEY UPDATE settings = VALUES(settings)
        `;
        
        await pool.query(query, [DEFAULT_USER_ID, JSON.stringify(newSettings)]);
        
        // Podríamos emitir un evento socket si queremos que el frontend se actualice en tiempo real al cambiar configuraciones
        req.io.emit('settings_updated', newSettings);
        
        res.json({ success: true, message: 'Configuraciones actualizadas exitosamente', data: newSettings });
    } catch (error) {
        console.error('Error updating settings:', error);
        res.status(500).json({ success: false, message: 'Error del servidor' });
    }
};

exports.initSettings = async (req, res) => {
    try {
        const query = `
            INSERT IGNORE INTO store_settings (user_id, settings) 
            VALUES (?, ?)
        `;
        await pool.query(query, [DEFAULT_USER_ID, JSON.stringify(DEFAULT_SETTINGS)]);
        res.json({ success: true, message: 'Configuraciones inicializadas' });
    } catch (error) {
        console.error('Error init settings:', error);
        res.status(500).json({ success: false, message: 'Error del servidor' });
    }
};
