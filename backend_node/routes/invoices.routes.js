const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const invoicesController = require('../controllers/invoices.controller');
const { verifyToken } = require('../middleware/auth.middleware');

// Middleware para verificar superadmin
const verifySuperAdmin = async (req, res, next) => {
    try {
        const userId = req.user.user_id;
        const [users] = await pool.execute('SELECT role FROM users WHERE id = ?', [userId]);
        if (!users.length || (users[0].role !== 'superadmin' && users[0].role !== 'admin')) {
            return res.status(403).json({ success: false, message: 'Acceso denegado.' });
        }
        next();
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error de servidor' });
    }
};

router.get('/', verifyToken, invoicesController.getMyInvoices);
router.get('/all', verifyToken, verifySuperAdmin, invoicesController.getAllInvoices);
router.get('/:id/pdf', verifyToken, invoicesController.downloadInvoicePDF);
router.get('/:id', verifyToken, invoicesController.getInvoice);

module.exports = router;
