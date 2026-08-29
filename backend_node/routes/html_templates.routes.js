const express = require('express');
const router = express.Router();
const htmlTemplatesController = require('../controllers/html_templates.controller');
const { verifyToken } = require('../middleware/auth.middleware');

router.get('/', verifyToken, htmlTemplatesController.listTemplates);
router.get('/:id', verifyToken, htmlTemplatesController.getTemplateById);

module.exports = router;
