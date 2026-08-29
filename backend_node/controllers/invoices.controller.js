const pool = require('../config/db');
const { generateInvoicePDF } = require('../services/pdf.service');

// Obtener todas las facturas del usuario logueado
exports.getMyInvoices = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const [invoices] = await pool.execute(
            'SELECT * FROM invoices WHERE user_id = ? ORDER BY created_at DESC',
            [userId]
        );
        res.json({ success: true, data: invoices });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error obteniendo facturas' });
    }
};

// Obtener una factura específica
exports.getInvoice = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const invoiceId = req.params.id;
        
        const [invoices] = await pool.execute(
            'SELECT * FROM invoices WHERE id = ? AND user_id = ?',
            [invoiceId, userId]
        );

        if (!invoices.length) {
            return res.status(404).json({ success: false, message: 'Factura no encontrada' });
        }

        res.json({ success: true, data: invoices[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error obteniendo factura' });
    }
};

// Descargar factura en PDF
exports.downloadInvoicePDF = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const invoiceId = req.params.id;

        // Permitir si es dueño o superadmin
        const [users] = await pool.execute('SELECT role FROM users WHERE id = ?', [userId]);
        const isSuperAdmin = users.length && (users[0].role === 'superadmin' || users[0].role === 'admin');

        let sql = 'SELECT i.*, u.name as customer_name, u.email as customer_email, u.phone as customer_phone FROM invoices i JOIN users u ON i.user_id = u.id WHERE i.id = ?';
        let params = [invoiceId];

        if (!isSuperAdmin) {
            sql += ' AND i.user_id = ?';
            params.push(userId);
        }

        const [invoices] = await pool.execute(sql, params);
        if (!invoices.length) {
            return res.status(404).json({ success: false, message: 'Factura no encontrada o no autorizada.' });
        }

        const invoice = invoices[0];
        const pdfBuffer = await generateInvoicePDF({
            invoiceNumber: invoice.invoice_number,
            createdAt: invoice.created_at,
            customerName: invoice.customer_name,
            customerEmail: invoice.customer_email,
            customerPhone: invoice.customer_phone,
            planName: invoice.plan_id ? `Plan ${invoice.plan_id.toUpperCase()}` : 'Plan NicaSpot',
            billingCycle: invoice.billing_cycle,
            amount: invoice.amount,
            cardBrand: invoice.card_brand,
            cardLast4: invoice.card_last4,
            status: invoice.status || 'PAGADO'
        });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=Factura-${invoice.invoice_number}.pdf`);
        res.send(pdfBuffer);
    } catch (error) {
        console.error('Error generando PDF de factura:', error);
        res.status(500).json({ success: false, message: 'Error al generar PDF: ' + error.message });
    }
};

// Obtener todas las facturas (Solo Superadmin)
exports.getAllInvoices = async (req, res) => {
    try {
        const [invoices] = await pool.execute(
            `SELECT i.*, u.name as user_name, u.email as user_email 
             FROM invoices i 
             JOIN users u ON i.user_id = u.id 
             ORDER BY i.created_at DESC`
        );
        res.json({ success: true, data: invoices });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error obteniendo facturas globales' });
    }
};
