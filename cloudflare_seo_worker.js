/**
 * Cloudflare Worker for NicaSpot SEO
 * Intercepts requests from social media bots and returns HTML with Open Graph tags.
 * Normal users are passed through to the React SPA.
 */

const BOT_AGENTS = [
  'googlebot',
  'bingbot',
  'yandexbot',
  'duckduckbot',
  'slurp',
  'twitterbot',
  'facebookexternalhit',
  'linkedinbot',
  'embedly',
  'baiduspider',
  'pinterest',
  'slackbot',
  'vkShare',
  'facebot',
  'outbrain',
  'W3C_Validator',
  'whatsapp',
  'telegrambot',
  'discordbot'
];

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const userAgent = request.headers.get('User-Agent') || '';
    
    // Check if the request is from a bot
    const isBot = BOT_AGENTS.some(bot => userAgent.toLowerCase().includes(bot.toLowerCase()));
    
    // We only care about root paths or catalog paths, not static assets like .js, .css, etc.
    const isAsset = url.pathname.match(/\.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$/i);

    // Si es un bot y no está pidiendo un asset estático
    if (isBot && !isAsset) {
      
      let catalogId = null;
      let catalogSlug = null;
      
      // 1. Check if the URL is like /catalogo/slug o /catalogs/id
      const pathParts = url.pathname.split('/').filter(Boolean);
      if (pathParts[0] === 'catalogo' && pathParts[1]) {
        catalogSlug = pathParts[1];
      } else if (pathParts[0] === 'catalogs' && pathParts[1]) {
        catalogId = pathParts[1];
      }
      
      // 2. Check if the URL is a subdomain (e.g. mi-tienda.nicaspotni.com)
      const hostname = url.hostname;
      if (hostname !== 'nicaspotni.com' && hostname !== 'www.nicaspotni.com' && hostname !== 'localhost') {
         // Subdomain logic - we could use the subdomain as slug
         catalogSlug = hostname.split('.')[0];
      }

      // Si tenemos un ID o Slug de catálogo, lo buscamos en Firebase
      if (catalogId || catalogSlug) {
        // Obtenemos los datos del catálogo usando la API REST de Firestore
        const projectId = 'nicaspot-1d966';
        const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/Catalogs`;
        
        let catalogData = null;
        
        try {
          if (catalogId) {
             const res = await fetch(`${firestoreUrl}/${catalogId}`);
             if (res.ok) catalogData = await res.json();
          } 
          
          // En NicaSpot, los catálogos se guardan con el slug como ID de documento en Firestore.
          if (!catalogData && catalogSlug) {
             const res = await fetch(`${firestoreUrl}/${catalogSlug}`);
             if (res.ok) catalogData = await res.json();
          }
          
          if (catalogData && catalogData.fields) {
             const fields = catalogData.fields;
             const title = fields.title?.stringValue || 'NicaSpot Catalog';
             const description = fields.description?.stringValue || 'Catálogo de productos';
             // Priorizar seoImageUrl sobre coverImageUrl
             const image = fields.seoImageUrl?.stringValue || fields.coverImageUrl?.stringValue || '';
             
             // Generar HTML simple para el bot con las etiquetas Open Graph
             const html = `
               <!DOCTYPE html>
               <html lang="es">
                 <head>
                   <meta charset="utf-8" />
                   <title>${title}</title>
                   <meta name="description" content="${description}" />
                   
                   <!-- Open Graph / Facebook / WhatsApp -->
                   <meta property="og:type" content="website" />
                   <meta property="og:url" content="${url.href}" />
                   <meta property="og:title" content="${title}" />
                   <meta property="og:description" content="${description}" />
                   <meta property="og:image" content="${image}" />
                   
                   <!-- Twitter -->
                   <meta name="twitter:card" content="summary_large_image" />
                   <meta name="twitter:url" content="${url.href}" />
                   <meta name="twitter:title" content="${title}" />
                   <meta name="twitter:description" content="${description}" />
                   <meta name="twitter:image" content="${image}" />
                 </head>
                 <body>
                   <h1>${title}</h1>
                   <p>${description}</p>
                 </body>
               </html>
             `;
             
             return new Response(html, {
               headers: { 'Content-Type': 'text/html;charset=UTF-8' }
             });
          }
        } catch (error) {
           console.error("Error fetching from Firebase:", error);
           // Si falla, lo dejamos pasar al proxy normal
        }
      }
    }
    
    // Si no es bot, o no encontramos el catálogo, pasar la petición al servidor original (Hostinger)
    return fetch(request);
  }
};
