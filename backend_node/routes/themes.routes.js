const express = require('express');
const router = express.Router();
const themesController = require('../controllers/themes.controller');
const { verifyToken } = require('../middleware/auth.middleware');

router.use(verifyToken);
router.get('/', themesController.getThemes);
router.get('/predefined', themesController.getPredefinedThemes);
router.post('/', themesController.createTheme);
router.put('/:id', themesController.updateTheme);
router.delete('/:id', themesController.deleteTheme);

module.exports = router;
