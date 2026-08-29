const express = require('express');
const router = express.Router();
const productsController = require('../controllers/products.controller');
const { verifyToken } = require('../middleware/auth.middleware');
const { checkProductLimit } = require('../middleware/subscriptionLimits');

router.get('/', verifyToken, productsController.list);
router.get('/stock-movements', verifyToken, productsController.getAllStockMovements);
router.get('/:id', verifyToken, productsController.getOne);
router.get('/:id/stock-history', verifyToken, productsController.getStockHistory);
router.post('/:id/stock-adjust', verifyToken, productsController.adjustStock);
router.post('/', verifyToken, checkProductLimit, productsController.create);
router.put('/:id', verifyToken, productsController.update);
router.delete('/:id', verifyToken, productsController.delete);

module.exports = router;
