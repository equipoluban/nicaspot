const express = require('express');
const router = express.Router();
const palettesController = require('../controllers/palettes.controller');
const { verifyToken } = require('../middleware/auth.middleware');

router.use(verifyToken);

router.get('/list', palettesController.list);
router.post('/create', palettesController.create);

module.exports = router;
