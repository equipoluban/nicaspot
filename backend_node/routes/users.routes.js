const express = require('express');
const router = express.Router();
const usersController = require('../controllers/users.controller');
const { verifyToken, verifyAdmin, verifyRole } = require('../middleware/auth.middleware');

router.use(verifyToken);

// El Auditor puede consultar el listado de usuarios (solo lectura); la escritura sigue siendo de Admin.
router.get('/list', verifyRole(['admin', 'superadmin', 'auditor']), usersController.list);
router.get('/me', usersController.me);

router.post('/change-password', usersController.changePassword);
router.post('/me/schedule-deletion', usersController.scheduleDeletion);
router.post('/create', verifyAdmin, usersController.create);

router.put('/:id/update', usersController.update);
router.put('/:id/subscription', verifyAdmin, usersController.updateSubscription);

router.delete('/:id', verifyAdmin, usersController.delete);

module.exports = router;
