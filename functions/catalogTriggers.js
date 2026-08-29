const functions = require('firebase-functions/v1');
const admin = require('firebase-admin');
const fetch = require('node-fetch');

if (!admin.apps.length) {
  admin.initializeApp();
}

// Notificar a Google sobre cambios en el sitemap
const notifyGoogleAboutSitemap = async () => {
  try {
    const response = await fetch('https://www.google.com/ping?sitemap=https://www.catalogosnicaspot.com/sitemap.xml');
    
    if (response.ok) {
      console.log('✅ Google notificado sobre cambios en el sitemap');
      return true;
    } else {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
  } catch (error) {
    console.error('❌ Error notificando a Google sobre sitemap:', error);
    return false;
  }
};

// Notificar a Bing también (opcional)
const notifyBingAboutSitemap = async () => {
  try {
    const response = await fetch('https://www.bing.com/ping?sitemap=https://www.catalogosnicaspot.com/sitemap.xml');
    
    if (response.ok) {
      console.log('✅ Bing notificado sobre cambios en el sitemap');
      return true;
    }
    return false;
  } catch (error) {
    console.error('❌ Error notificando a Bing:', error);
    return false;
  }
};

exports.onCatalogUpdate = functions.firestore
  .document('Catalogs/{catalogId}')
  .onWrite(async (change, context) => {
    const catalogId = context.params.catalogId;
    const catalogData = change.after.exists ? change.after.data() : null;

    console.log(`📝 Procesando catálogo: ${catalogId}`);

    // Si el catálogo fue eliminado o marcado como no público
    if (!catalogData || !catalogData.isPublic) {
      console.log(`🗑️ Catálogo ${catalogId} eliminado o marcado como no público`);
      
      // Notificar a Google sobre el cambio en el sitemap
      await notifyGoogleAboutSitemap();
      return null;
    }

    // Si es un catálogo nuevo o actualizado y es público
    if (catalogData.isPublic) {
      console.log(`🚀 Catálogo público detectado: ${catalogId}`);

      try {
        // Notificar a Google
        const googleNotified = await notifyGoogleAboutSitemap();
        
        // Notificar a Bing (opcional)
        await notifyBingAboutSitemap();

        // Registrar en logs para seguimiento
        await admin.firestore().collection('IndexingLogs').add({
          catalogId: catalogId,
          catalogTitle: catalogData.title,
          action: change.before.exists ? 'updated' : 'created',
          googleNotified: googleNotified,
          timestamp: admin.firestore.FieldValue.serverTimestamp(),
          url: `https://www.catalogosnicaspot.com/catalogs/${catalogId}`
        });

        console.log(`✅ Proceso de indexación completado para ${catalogId}`);
        
      } catch (error) {
        console.error(`❌ Error en el proceso de indexación para ${catalogId}:`, error);
        
        // Registrar error
        await admin.firestore().collection('IndexingErrors').add({
          catalogId: catalogId,
          catalogTitle: catalogData.title,
          error: error.message,
          timestamp: admin.firestore.FieldValue.serverTimestamp()
        });
      }
    }

    return null;
  });

// Función para forzar la re-indexación de un catálogo específico
exports.forceReindexCatalog = functions.https.onCall(async (data, context) => {
  // Verificar autenticación
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Usuario no autenticado');
  }

  const catalogId = data.catalogId;
  
  if (!catalogId) {
    throw new functions.https.HttpsError('invalid-argument', 'catalogId es requerido');
  }

  try {
    const catalogDoc = await admin.firestore().collection('Catalogs').doc(catalogId).get();
    
    if (!catalogDoc.exists) {
      throw new functions.https.HttpsError('not-found', 'Catálogo no encontrado');
    }

    const catalogData = catalogDoc.data();
    
    if (!catalogData.isPublic) {
      throw new functions.https.HttpsError('failed-precondition', 'El catálogo no es público');
    }

    // Notificar a Google
    const googleNotified = await notifyGoogleAboutSitemap();

    // Registrar la acción
    await admin.firestore().collection('IndexingLogs').add({
      catalogId: catalogId,
      catalogTitle: catalogData.title,
      action: 'manual_reindex',
      googleNotified: googleNotified,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      requestedBy: context.auth.uid
    });

    return {
      success: true,
      message: 'Re-indexación solicitada a Google',
      catalogId: catalogId,
      catalogTitle: catalogData.title,
      googleNotified: googleNotified
    };

  } catch (error) {
    console.error('❌ Error en re-indexación manual:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});