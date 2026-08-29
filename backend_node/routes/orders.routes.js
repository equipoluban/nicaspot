const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/orders.controller');
// const { authenticate } = require('../middleware/auth.middleware'); // Si tienes auth

router.post('/', ordersController.createOrder);
router.get('/', ordersController.getOrders);
router.get('/:id', ordersController.getOrderById);
router.put('/:id/status', ordersController.updateOrderStatus);

module.exports = router;
