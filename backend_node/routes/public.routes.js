const express = require('express');
const router = express.Router();
const publicController = require('../controllers/public.controller');
const seoController = require('../controllers/seo.controller');

// Rutas públicas, sin verifyToken
router.get('/products', publicController.getPublicProducts);
router.get('/products/:id', publicController.getPublicProduct);
router.get('/catalogs/:catalog_id', publicController.getCatalog);
router.get('/catalogs/by-slug/:slug', publicController.getCatalogBySlug);
router.get('/catalogs/:id/sitemap.xml', seoController.getCatalogSitemap);
router.get('/sitemap.xml', seoController.getGlobalSitemap);

const catalogsController = require('../controllers/catalogs.controller');
router.get('/resolve-domain', catalogsController.resolveDomain);
router.post('/log-error', publicController.logError);

module.exports = router;

