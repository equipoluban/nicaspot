const express = require('express');
const router = express.Router();
const notificationsController = require('../controllers/notifications.controller');
const { verifyToken, verifyAdmin } = require('../middleware/auth.middleware');

router.use(verifyToken);

router.get('/', notificationsController.list); // list my notifications
router.post('/create', verifyAdmin, notificationsController.create);

module.exports = router;
