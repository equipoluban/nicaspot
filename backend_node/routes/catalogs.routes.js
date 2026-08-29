const express = require('express');
const router = express.Router();
const catalogsController = require('../controllers/catalogs.controller');
const seoController = require('../controllers/seo.controller');
const { verifyToken } = require('../middleware/auth.middleware');
const { checkCatalogLimit } = require('../middleware/subscriptionLimits');

router.get('/list', verifyToken, catalogsController.list);
router.get('/check-subdomain', verifyToken, catalogsController.checkSubdomain);
router.post('/init', verifyToken, checkCatalogLimit, catalogsController.init);
router.get('/templates', verifyToken, catalogsController.getTemplates);
router.post('/save-template', verifyToken, catalogsController.saveTemplate);
router.get('/by-uuid/:uuid', verifyToken, catalogsController.getByUuid);
router.get('/by-slug/:slug', catalogsController.getBySlug); // Público

// SEO & Google Indexing Routes
router.get('/:id/seo', verifyToken, seoController.getSeo);
router.put('/:id/seo', verifyToken, seoController.updateSeo);
router.post('/:id/seo/request-indexing', verifyToken, seoController.requestIndexing);

router.get('/:id', verifyToken, catalogsController.getOne);
router.get('/:id/sso-token', verifyToken, catalogsController.getSsoToken);
router.put('/:id', verifyToken, catalogsController.update);
router.post('/:id/publish', verifyToken, catalogsController.publish);
router.post('/:id/unpublish', verifyToken, catalogsController.unpublish);
router.post('/:id/schedule', verifyToken, catalogsController.schedule);
router.get('/:id/versions', verifyToken, catalogsController.getVersions);
router.post('/:id/revert/:version', verifyToken, catalogsController.revertVersion);
router.delete('/:id', verifyToken, catalogsController.delete);

module.exports = router;

