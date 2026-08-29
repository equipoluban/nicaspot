import { useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';

function DynamicMetaTags() {
  const { id } = useParams();
  const [catalog, setCatalog] = useState(null);

  useEffect(() => {
    const fetchCatalog = async () => {
      const docRef = doc(db, 'Catalogs', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setCatalog(docSnap.data());
      }
    };

    if (id) fetchCatalog();
  }, [id]);

  if (!catalog) return null;

  return (
    <Helmet>
      <title>{catalog.title} | Mi Catálogo</title>
      <meta name="description" content={catalog.description || 'Catálogo de productos'} />
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={window.location.href} />
      <meta property="og:title" content={catalog.title} />
      <meta property="og:description" content={catalog.description || 'Catálogo de productos'} />
      <meta property="og:image" content={catalog.seoImageUrl || catalog.coverImageUrl} />
      
      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={window.location.href} />
      <meta name="twitter:title" content={catalog.title} />
      <meta name="twitter:description" content={catalog.description || 'Catálogo de productos'} />
      <meta name="twitter:image" content={catalog.seoImageUrl || catalog.coverImageUrl} />
    </Helmet>
  );
}

export default DynamicMetaTags;
