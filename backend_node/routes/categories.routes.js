const express = require('express');
const router = express.Router();
const categoriesController = require('../controllers/categories.controller');
const { verifyToken } = require('../middleware/auth.middleware');

router.get('/', verifyToken, categoriesController.list);
router.get('/:id', verifyToken, categoriesController.getOne);
router.post('/', verifyToken, categoriesController.create);
router.put('/:id', verifyToken, categoriesController.update);
router.delete('/:id', verifyToken, categoriesController.delete);

module.exports = router;
