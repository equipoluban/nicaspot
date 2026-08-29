const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

const { verifyToken } = require('../middleware/auth.middleware');

router.post('/login', authController.login);
router.post('/register', authController.register);
router.post('/google', authController.googleLogin);
router.post('/logout', authController.logout);
router.post('/sso-login', authController.ssoLogin);
router.get('/me', verifyToken, authController.getMe);

module.exports = router;
