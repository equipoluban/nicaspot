const pool = require('../config/db');

// Crear un nuevo pedido
exports.createOrder = async (req, res) => {
    try {
        const { customer_name, customer_phone, customer_email, customer_address, notes, items, subtotal, total, payment_method } = req.body;

        // Validar stock antes de crear (simple validación)
        for (const item of items) {
            const [rows] = await pool.query('SELECT stock FROM products WHERE id = ?', [item.id]);
            if (rows.length === 0 || rows[0].stock < item.quantity) {
                return res.status(400).json({ success: false, message: `Stock insuficiente para ${item.name}` });
            }
        }

        // Generar número de orden
        const order_number = 'ORD-' + Date.now().toString().slice(-6) + '-' + Math.floor(Math.random() * 1000);

        const query = `
            INSERT INTO orders 
            (order_number, customer_name, customer_phone, customer_email, customer_address, notes, items, subtotal, total, payment_method) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const values = [order_number, customer_name, customer_phone, customer_email || null, customer_address || null, notes || null, JSON.stringify(items), subtotal, total, payment_method || 'whatsapp'];

        const [result] = await pool.query(query, values);
        
        // Restar stock
        for (const item of items) {
            await pool.query('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.id]);
            // Registrar movimiento de stock
            await pool.query(`INSERT INTO stock_movements (product_id, quantity, type, reference, notes) VALUES (?, ?, 'sale', ?, 'Pedido por WhatsApp')`, [item.id, -item.quantity, order_number]);
            
            // Emitir evento socket.io para actualizar inventario en tiempo real
            req.io.emit('stock_updated', { productId: item.id, quantityChanged: -item.quantity });
        }

        res.status(201).json({ success: true, message: 'Pedido creado exitosamente', data: { orderId: result.insertId, order_number } });
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({ success: false, message: 'Error del servidor' });
    }
};

// Obtener todos los pedidos (Admin)
exports.getOrders = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM orders ORDER BY created_at DESC');
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Error getting orders:', error);
        res.status(500).json({ success: false, message: 'Error del servidor' });
    }
};

// Obtener un pedido específico
exports.getOrderById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM orders WHERE id = ?', [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Pedido no encontrado' });
        }
        
        res.json({ success: true, data: rows[0] });
    } catch (error) {
        console.error('Error getting order:', error);
        res.status(500).json({ success: false, message: 'Error del servidor' });
    }
};

// Actualizar estado del pedido (Admin)
exports.updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
             return res.status(400).json({ success: false, message: 'Estado inválido' });
        }

        // Obtener el estado actual
        const [orderRows] = await pool.query('SELECT status, items, order_number FROM orders WHERE id = ?', [id]);
        if (orderRows.length === 0) {
             return res.status(404).json({ success: false, message: 'Pedido no encontrado' });
        }
        
        const currentStatus = orderRows[0].status;
        const items = orderRows[0].items; // mysql2 devuelve JSON parseado si se configuró o lo podemos parsear manual

        // Si se cancela, devolver stock
        if (status === 'cancelled' && currentStatus !== 'cancelled') {
            const parsedItems = typeof items === 'string' ? JSON.parse(items) : items;
            for (const item of parsedItems) {
                await pool.query('UPDATE products SET stock = stock + ? WHERE id = ?', [item.quantity, item.id]);
                await pool.query(`INSERT INTO stock_movements (product_id, quantity, type, reference, notes) VALUES (?, ?, 'return', ?, 'Cancelación de pedido')`, [item.id, item.quantity, orderRows[0].order_number]);
                
                // Emitir evento para restablecer visualmente el stock
                req.io.emit('stock_updated', { productId: item.id, quantityChanged: item.quantity });
            }
        }

        await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
        res.json({ success: true, message: 'Estado del pedido actualizado' });
    } catch (error) {
        console.error('Error updating order status:', error);
        res.status(500).json({ success: false, message: 'Error del servidor' });
    }
};
