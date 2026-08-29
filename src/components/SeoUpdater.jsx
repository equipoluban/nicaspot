// src/components/SeoUpdater.jsx
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';

const SeoUpdater = () => {
  const { id } = useParams();

  useEffect(() => {
    const updateSeo = async () => {
      if (!id) return;
      
      const docSnap = await getDoc(doc(db, 'catalogs', id));
      if (docSnap.exists()) {
        const catalog = docSnap.data();
        
        // Actualizar metadatos
        document.title = `${catalog.title} | NicaSpot`;
        
        let metaDesc = document.querySelector('meta[name="description"]');
        if (!metaDesc) {
          metaDesc = document.createElement('meta');
          metaDesc.name = 'description';
          document.head.appendChild(metaDesc);
        }
        metaDesc.content = catalog.description || `Catálogo digital en NicaSpot`;
      }
    };
    
    updateSeo();
  }, [id]);

  return null;
};

export default SeoUpdater;
