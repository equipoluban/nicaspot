const express = require('express');
const router = express.Router();
const mediaController = require('../controllers/media.controller');
const { verifyToken } = require('../middleware/auth.middleware');

router.use(verifyToken);
router.post('/upload', mediaController.uploadFile);
router.post('/register', mediaController.registerMedia);
router.post('/', mediaController.registerMedia);
router.get('/', mediaController.getMedia);
router.delete('/:id', mediaController.deleteMedia);

module.exports = router;
