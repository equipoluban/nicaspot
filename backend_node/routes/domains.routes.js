const express = require('express');
const router = express.Router();
const domainsController = require('../controllers/domains.controller');
const { verifyToken } = require('../middleware/auth.middleware');

// Rutas públicas / autenticadas
router.get('/check-availability', domainsController.checkAvailability);
router.get('/my-domains', verifyToken, domainsController.getMyDomains);
router.post('/reassign', verifyToken, domainsController.reassignDomain);
router.post('/verify-dns', verifyToken, domainsController.verifyDns);
router.post('/connect', verifyToken, domainsController.connectDomain);
router.post('/disconnect', verifyToken, domainsController.disconnectDomain);
router.post('/purchase', verifyToken, domainsController.purchaseDomain);
router.post('/pay', verifyToken, domainsController.payDomain);


module.exports = router;

