const express = require('express');
const router = express.Router();
const controller = require('../controllers/payment_methods.controller');
const { verifyToken } = require('../middleware/auth.middleware');

router.get('/', verifyToken, controller.getPaymentMethods);
router.post('/', verifyToken, controller.addPaymentMethod);
router.put('/:id/default', verifyToken, controller.setDefaultPaymentMethod);
router.delete('/:id', verifyToken, controller.deletePaymentMethod);

module.exports = router;
