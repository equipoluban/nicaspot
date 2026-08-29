const admin = require('firebase-admin');
const fetch = require('node-fetch');

const generateSitemap = async (req, res) => {
  try {
    const catalogsSnapshot = await admin.firestore()
      .collection('Catalogs')
      .where('isPublic', '==', true)
      .get();
    
    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>https://www.catalogosnicaspot.com</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>`;
    
    catalogsSnapshot.forEach(doc => {
      const catalog = doc.data();
      const lastmod = catalog.updatedAt ? 
        new Date(catalog.updatedAt.seconds * 1000).toISOString().split('T')[0] : 
        new Date().toISOString().split('T')[0];
      
      xml += `
  <url>
    <loc>https://www.catalogosnicaspot.com/catalogs/${doc.id}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>`;
      
      // Agregar imagen si existe
      if (catalog.coverImageUrl || catalog.logoUrl) {
        xml += `
    <image:image>
      <image:loc>${catalog.coverImageUrl || catalog.logoUrl}</image:loc>
      <image:title>${(catalog.title || 'Catálogo NicasSpot').replace(/[^\w\s]/gi, '')}</image:title>`;
        
        if (catalog.description) {
          xml += `
      <image:caption>${catalog.description.replace(/[^\w\s]/gi, '').substring(0, 200)}</image:caption>`;
        }
        
        xml += `
    </image:image>`;
      }
      
      xml += `
  </url>`;
    });
    
    xml += `
</urlset>`;
    
    res.set('Content-Type', 'application/xml');
    res.status(200).send(xml);
  } catch (error) {
    console.error('Error generating sitemap:', error);
    res.status(500).send('Error generating sitemap');
  }
};

module.exports = { generateSitemap };