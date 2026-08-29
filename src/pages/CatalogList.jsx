import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api'; 
import noDataImage from '../assets/no-data.png';
import { AiOutlineDelete, AiOutlineShareAlt, AiOutlineEdit, AiOutlineSetting } from 'react-icons/ai';
import Swal from 'sweetalert2';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import flags from 'react-phone-number-input/flags';
import { uploadImageToFirebase } from '../utils/uploadImage';
import GoogleSeoModal from '../components/seo/GoogleSeoModal';
import DomainManagerModal from '../components/domains/DomainManagerModal';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';

function CatalogList() {
  const [catalogs, setCatalogs] = useState([]);
  const [profile, setProfile] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [palettes, setPalettes] = useState([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCatalog, setEditingCatalog] = useState(null);
  const [isSeoModalOpen, setIsSeoModalOpen] = useState(false);
  const [selectedSeoCatalog, setSelectedSeoCatalog] = useState(null);
  const [isDomainModalOpen, setIsDomainModalOpen] = useState(false);
  const [selectedDomainCatalog, setSelectedDomainCatalog] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('published');

  const [phone, setPhone] = useState('');
  const [coverImage, setCoverImage] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [logo, setLogo] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [selectedPalette, setSelectedPalette] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();


  const allowedCountries = ['CR', 'NI', 'US'];
  const countryNames = {
    NI: 'Nicaragua (+505)',
    CR: 'Costa Rica (+506)',
    US: 'Estados Unidos (+1)'
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      
      try {
        const resp = await apiFetch('catalogs/list', { method: 'GET' });
        
        if (user) {
            setProfile(user);
        }

        if (resp.success) {
           setCatalogs(resp.data.map(c => ({
              ...c,
              coverImageUrl: c.cover_image_url || 'https://placehold.co/400x200?text=Sin+imagen',
              logoUrl: c.logo_url
           })));
        }

        // Si existe un endpoint de paletas:
        const palResp = await apiFetch('palettes/list', { method: 'GET' }).catch(() => ({ success: false, data: []}));
        if (palResp && palResp.success) {
           setPalettes(palResp.data);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user]);

  useEffect(() => {
    // Solo mostrar el tour si ya cargó el perfil y no lo ha visto antes
    if (profile && !localStorage.getItem('nicaspot_tour_seen')) {
      const tour = driver({
        showProgress: true,
        animate: true,
        nextBtnText: 'Siguiente',
        prevBtnText: 'Anterior',
        doneBtnText: '¡Entendido!',
        steps: [
          {
            element: '#tour-catalogs',
            popover: {
              title: 'Tus Tiendas (Catálogos)',
              description: 'Aquí puedes crear y gestionar todas tus tiendas digitales. Cada catálogo es una tienda independiente.',
              side: "right", align: 'start'
            }
          },
          {
            element: '#tour-products',
            popover: {
              title: 'Tus Productos',
              description: 'Sube las fotos de tus productos, asigna precios y categorías para mostrarlos en tus catálogos.',
              side: "right", align: 'start'
            }
          },
          {
            element: '#tour-orders',
            popover: {
              title: 'Gestión de Pedidos',
              description: 'Cada vez que un cliente te compre algo, aparecerá aquí para que puedas gestionarlo.',
              side: "right", align: 'start'
            }
          },
          {
            element: '#tour-domains',
            popover: {
              title: 'Mis Dominios',
              description: 'Conecta un dominio propio (ej. mitienda.com) a cualquiera de tus catálogos.',
              side: "right", align: 'start'
            }
          },
          {
            element: '#tour-settings',
            popover: {
              title: 'Configuración',
              description: 'Ajusta métodos de pago, mensajes automáticos y más detalles de tu negocio.',
              side: "right", align: 'start'
            }
          }
        ],
        onDestroyStarted: () => {
          if (!tour.hasNextStep() || window.confirm("¿Seguro que quieres saltar el recorrido?")) {
            localStorage.setItem('nicaspot_tour_seen', 'true');
            tour.destroy();
          }
        }
      });
      // Pequeño timeout para asegurar que el sidebar está renderizado
      setTimeout(() => tour.drive(), 500);
    }
  }, [profile]);

  const handleDelete = async (catalogId) => {
    setDeletingId(catalogId);
    const result = await Swal.fire({
      title: '¿ELIMINAR CATÁLOGO PERMANENTEMENTE?',
      html: `
        <div style="text-align: left; font-size: 14px; margin-top: 10px;">
          <p style="color: #ef4444; font-weight: bold; text-align: center; margin-bottom: 15px; font-size: 16px;">¡ADVERTENCIA CRÍTICA!</p>
          <p>Estás a punto de eliminar este catálogo. Al hacerlo, <b>absolutamente TODO</b> se perderá sin posibilidad de recuperación:</p>
          <ul style="margin-top: 10px; margin-bottom: 15px; padding-left: 20px; line-height: 1.6;">
            <li>El subdominio y tu página web dejarán de estar disponibles inmediatamente.</li>
            <li>Se eliminarán todos los productos, categorías y configuraciones asociadas.</li>
            <li>Se perderá el historial completo de pedidos de este catálogo.</li>
            <li><b>Nota sobre imágenes:</b> Las fotos permanecerán en tu Galería de Medios global por si las usas en otros catálogos, pero se desvincularán de aquí.</li>
          </ul>
          <p style="font-weight: bold;">Esta acción es IRREVERSIBLE.</p>
          <p style="margin-top: 15px;">Para confirmar, escribe la palabra <b>ELIMINAR</b> en la caja de abajo:</p>
        </div>
      `,
      icon: 'error',
      input: 'text',
      inputPlaceholder: 'Escribe ELIMINAR',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Sí, eliminar todo definitivamente',
      cancelButtonText: 'Cancelar',
      preConfirm: (inputValue) => {
        if (inputValue !== 'ELIMINAR') {
          Swal.showValidationMessage('Debes escribir la palabra ELIMINAR (en mayúsculas) para confirmar');
          return false;
        }
        return true;
      }
    });

    if (!result.isConfirmed) {
      setDeletingId(null);
      return;
    }

    setIsDeleting(true);
    try {
      const resp = await apiFetch(`catalogs/${catalogId}`, {
         method: 'DELETE'
      });

      if (resp.success) {
         setCatalogs(prev => prev.filter(c => c.id !== catalogId));
         Swal.fire('¡Eliminado!', 'El catálogo ha sido eliminado correctamente', 'success');
      }
    } catch (error) {
      Swal.fire('Error', error.message || 'No se pudo eliminar el catálogo', 'error');
    } finally {
      setIsDeleting(false);
      setDeletingId(null);
    }
  };

  const handleShare = async (catalog) => {
    if (catalog.review_status !== 'approved') {
        Swal.fire({
            title: 'No disponible',
            text: 'Este catálogo aún no ha sido aprobado por los administradores. Debe estar aprobado para poder compartirlo.',
            icon: 'warning'
        });
        return;
    }
    let catalogUrl = '';
    const protocol = window.location.protocol;
    if (catalog.custom_domain) {
      catalogUrl = `https://${catalog.custom_domain}`;
    } else if (catalog.subdomain) {
      const baseHost = window.location.hostname.replace('www.', '');
      catalogUrl = `${protocol}//${catalog.subdomain}.${baseHost === 'localhost' ? 'localhost:5173' : baseHost}`;
    } else {
      catalogUrl = `${window.location.origin}/catalogo/${catalog.slug || catalog.uuid}`;
    }
    try {
      if (navigator.share) {
        await navigator.share({
          title: catalog.name || catalog.title,
          text: catalog.description || 'Echa un vistazo a este catálogo',
          url: catalogUrl
        });
        return;
      }

      await navigator.clipboard.writeText(catalogUrl);
      Swal.fire({
          title: 'Compartir catálogo',
          text: 'Enlace copiado al portapapeles: ' + catalogUrl,
          icon: 'success'
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const handleEditDesign = (catalog) => {
    navigate(`/catalogs/edit/${catalog.uuid}`);
  };

  const handleEditCatalog = (catalog) => {
    setEditingCatalog(catalog);
    setTitle(catalog.name || catalog.title);
    setDescription(catalog.description);
    setStatus(catalog.status || 'published');
    setPhone(catalog.phone || '');
    setCoverPreview(catalog.coverImageUrl);
    setLogoPreview(catalog.logoUrl);
    setSelectedPalette(catalog.palette_id || null);
    setShowEditModal(true);
  };

  const handleImageChange = (e, setImage, setPreview) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async (file, category) => {
      try {
        return await uploadImageToFirebase(file, category);
      } catch (err) {
        throw new Error("Fallo subiendo imagen: " + err.message);
      }
  };

  const handleUpdateCatalog = async (e) => {
    e.preventDefault();
    if (!title || !description) return;
    if (!logo && !logoPreview) {
      Swal.fire("Atención", "El logo es obligatorio", "warning");
      return;
    }
    if (!coverImage && !coverPreview) {
      Swal.fire("Atención", "La portada es obligatoria", "warning");
      return;
    }
  
    setIsUpdating(true);
    try {
      Swal.fire({
        title: 'Actualizando catálogo...',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
      });
  
      let newCoverUrl = editingCatalog.coverImageUrl;
      if (coverImage) newCoverUrl = await uploadImage(coverImage, 'cover');
      
      let newLogoUrl = editingCatalog.logoUrl;
      if (logo) newLogoUrl = await uploadImage(logo, 'logo');

      const updateData = {
          title,
          description,
          status,
          phone,
          cover_image_url: newCoverUrl,
          logo_url: newLogoUrl,
          palette_id: selectedPalette || null
      };

      const resp = await apiFetch(`catalogs/${editingCatalog.id}`, {
          method: 'PUT',
          body: JSON.stringify(updateData)
      });

      if (resp.success) {
        setCatalogs(catalogs.map(catalog => {
          if (catalog.id === editingCatalog.id) {
            return { ...catalog, ...updateData, coverImageUrl: newCoverUrl, logoUrl: newLogoUrl };
          }
          return catalog;
        }));
  
        Swal.close();
        setShowEditModal(false);
        Swal.fire({ position: "top-end", icon: "success", title: "Catálogo actualizado", showConfirmButton: false, timer: 1500 });
      }
    } catch (error) {
      Swal.fire({ icon: "error", title: "Error", text: error.message });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleNewCatalog = () => {
    const isFree = !profile?.subscription || (profile.subscription.typeName && profile.subscription.typeName.toLowerCase().includes('gratis')) || profile.plan_id === 'free';
    const isPro = profile?.subscription?.typeName && profile.subscription.typeName.toLowerCase().includes('pro');
    
    if (isFree && catalogs.length >= 1) {
       Swal.fire({
          icon: 'warning',
          title: 'Límite alcanzado',
          text: 'Tu plan actual permite 1 catálogo. Obtén un plan de pago para crear específicamente hasta 3 catálogos y acceder a estadísticas avanzadas.',
          confirmButtonText: 'Ver Planes',
          showCancelButton: true,
          cancelButtonText: 'Cancelar'
       }).then((result) => {
          if (result.isConfirmed) {
             navigate('/subscription'); 
          }
       });
       return;
    }

    if (isPro && catalogs.length >= 3) {
       Swal.fire({
          icon: 'warning',
          title: 'Límite alcanzado',
          text: 'Tu plan Profesional permite un máximo de 3 catálogos. Contacta con soporte si necesitas más.',
       });
       return;
    }

    navigate('/catalogs/create');
  };

  const handleOpenSeo = (catalog) => {
    setSelectedSeoCatalog(catalog);
    setIsSeoModalOpen(true);
  };

  const handleOpenDomain = (catalog) => {
    setSelectedDomainCatalog(catalog);
    setIsDomainModalOpen(true);
  };

  const handleDomainUpdated = (newDomain) => {
    setCatalogs(prev => prev.map(c => c.id === selectedDomainCatalog?.id ? { ...c, custom_domain: newDomain } : c));
  };

  return (
    <div className="min-h-screen p-margin-mobile md:p-margin-desktop bg-background">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-headline-lg font-bold text-on-surface">Mis Catálogos</h1>
            <p className="text-body-md text-on-surface-variant mt-1">Gestiona tus tiendas y menúes digitales</p>
          </div>
          {/* SuperAdmin cannot create catalogs */}
          {user?.role !== 'superadmin' && user?.role !== 'admin' && (
            <button onClick={handleNewCatalog} className="bg-primary hover:bg-primary/90 transition-transform hover:scale-[1.02] text-on-primary font-label-md font-bold py-3 px-6 rounded-full flex items-center gap-2 shadow-sm">
              <span className="material-symbols-outlined text-[20px]">add</span>
              Nuevo Catálogo
            </button>
          )}
       </div>
       <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
         {isLoading ? (
            [1, 2, 3].map((n) => (
              <div key={`skel-${n}`} className="bg-surface-container-lowest rounded-[24px] p-6 border border-outline-variant/30 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="relative overflow-hidden rounded-[16px] mb-4 bg-gray-200 animate-pulse h-48 w-full"></div>
                  <div className="flex flex-col flex-grow">
                    <div className="h-6 bg-gray-200 animate-pulse rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 animate-pulse rounded w-1/2 mb-4"></div>
                    <div className="h-4 bg-gray-200 animate-pulse rounded w-full mb-1"></div>
                    <div className="h-4 bg-gray-200 animate-pulse rounded w-5/6 mb-4"></div>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-outline-variant/20">
                  <div className="h-10 bg-gray-200 animate-pulse rounded flex-1"></div>
                  <div className="h-10 w-10 bg-gray-200 animate-pulse rounded"></div>
                  <div className="h-10 w-10 bg-gray-200 animate-pulse rounded"></div>
                </div>
              </div>
            ))
         ) : catalogs.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center py-20 text-center bg-surface-container-lowest rounded-[24px] border border-outline-variant/30 shadow-sm mt-4">
              <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-primary text-[48px]">storefront</span>
              </div>
              <h2 className="text-headline-md font-bold text-on-surface mb-2">Aún no tienes catálogos</h2>
              <p className="text-body-lg text-on-surface-variant max-w-md mb-8">
                Crea tu primer catálogo para empezar a subir productos y recibir pedidos en línea. ¡Es rápido y fácil!
              </p>
              {user?.role !== 'superadmin' && user?.role !== 'admin' && (
                <button onClick={handleNewCatalog} className="bg-primary hover:bg-primary/90 transition-transform hover:scale-105 text-on-primary font-label-lg font-bold py-4 px-8 rounded-full shadow-md flex items-center gap-2">
                  <span className="material-symbols-outlined text-[24px]">add_circle</span>
                  Crear mi primer catálogo
                </button>
              )}
            </div>
         ) : catalogs.map(catalog => (
            <div key={catalog.id} className="bg-surface-container-lowest rounded-[24px] p-6 border border-outline-variant/30 shadow-sm flex flex-col justify-between group hover:border-outline-variant/60 transition-colors">
                <div>
                  <div className="relative overflow-hidden rounded-[16px] mb-4">
                    <img src={catalog.coverImageUrl} className="h-48 w-full object-cover group-hover:scale-105 transition-transform duration-300" alt="cover"/>
                    {catalog.logoUrl && (
                      <div className="absolute -bottom-4 left-4 border-4 border-surface-container-lowest rounded-full overflow-hidden w-16 h-16 bg-white shadow-sm">
                        <img src={catalog.logoUrl} className="w-full h-full object-cover" alt="logo" />
                      </div>
                    )}
                    {/* Status Badge */}
                    <div className="absolute top-4 right-4 flex flex-col gap-2 items-end">
                      {catalog.custom_domain && (
                        <span className="bg-blue-600 text-white px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow-sm flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">language</span>
                          {catalog.custom_domain}
                        </span>
                      )}
                      {catalog.review_status === 'pending_review' && (
                          <span className="bg-yellow-100/90 backdrop-blur text-yellow-800 px-3 py-1 rounded-full text-xs font-bold shadow-sm">En Revisión</span>
                      )}
                      {catalog.review_status === 'needs_correction' && (
                          <span className="bg-orange-100/90 backdrop-blur text-orange-800 px-3 py-1 rounded-full text-xs font-bold shadow-sm" title={catalog.review_comments}>Requiere Corrección</span>
                      )}
                      {catalog.review_status === 'rejected' && (
                          <span className="bg-red-100/90 backdrop-blur text-red-800 px-3 py-1 rounded-full text-xs font-bold shadow-sm" title={catalog.review_comments}>Rechazado</span>
                      )}
                      {catalog.review_status === 'approved' && catalog.status === 'published' && (
                          <span className="bg-green-100/90 backdrop-blur text-green-800 px-3 py-1 rounded-full text-xs font-bold shadow-sm">Publicado</span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col flex-grow">
                   <div className="flex justify-between items-start mb-2">
                     <h3 className="text-title-lg font-bold text-on-surface line-clamp-1">{catalog.name || catalog.title}</h3>
                     {catalog.status === 'draft' && (
                       <span className="px-2 py-1 bg-surface-container-high text-on-surface-variant text-label-sm font-bold rounded-md uppercase tracking-wider ml-2">Borrador</span>
                     )}
                   </div>
                   {catalog.status === 'published' && catalog.review_status === 'approved' && (
                     <div className="flex items-center text-body-sm text-on-surface-variant mb-4 font-medium">
                       <span className="material-symbols-outlined text-[16px] mr-1.5 opacity-80">link</span>
                       <a 
                         href={
                           catalog.custom_domain ? `https://${catalog.custom_domain}` 
                           : catalog.subdomain ? `${window.location.protocol}//${catalog.subdomain}.${window.location.hostname.replace('www.', '') === 'localhost' ? 'localhost:5173' : window.location.hostname.replace('www.', '')}` 
                           : `/catalogo/${catalog.slug || catalog.uuid}`
                         }
                         target="_blank" 
                         rel="noopener noreferrer" 
                         className="hover:text-primary transition-colors hover:underline line-clamp-1"
                         title="Abrir catálogo"
                       >
                         {
                           catalog.custom_domain ? catalog.custom_domain 
                           : catalog.subdomain ? `${catalog.subdomain}.${window.location.hostname.replace('www.', '') === 'localhost' ? 'localhost:5173' : window.location.hostname.replace('www.', '')}` 
                           : `/${catalog.slug || catalog.uuid}`
                         }
                       </a>
                     </div>
                   )}
                   <p className="text-body-sm text-on-surface-variant line-clamp-2 h-10">{catalog.description}</p>
                   
                   {/* Mensaje de rechazo/corrección */}
                   {(catalog.review_status === 'needs_correction' || catalog.review_status === 'rejected') && catalog.review_comments && (
                       <div className="mt-3 p-3 bg-error-container/20 rounded-xl border border-error-container">
                           <p className="text-xs font-bold text-on-surface-variant mb-1">Motivo / Mensaje:</p>
                           <p className="text-xs text-on-surface-variant">{catalog.review_comments}</p>
                       </div>
                   )}
                  </div>
                </div>
                 <div className="flex gap-2 justify-end mt-6 pt-4 border-t border-outline-variant/20">
                   {/* Edit/Configure/Share/SEO/Domain only for catalog owners */}
                   {user?.role !== 'superadmin' && user?.role !== 'admin' && (
                     <>
                       <button onClick={() => handleOpenDomain(catalog)} className="w-10 h-10 rounded-full flex items-center justify-center bg-indigo-500/10 text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all hover:scale-105 shadow-sm" title="Dominio Propio (Conectar)">
                         <span className="material-symbols-outlined text-[20px]">language</span>
                       </button>
                       <button onClick={() => handleOpenSeo(catalog)} className="w-10 h-10 rounded-full flex items-center justify-center bg-blue-500/10 text-blue-600 hover:bg-blue-600 hover:text-white transition-all hover:scale-105 shadow-sm" title="Aparecer en Google (SEO & Indexación)">
                         <span className="material-symbols-outlined text-[20px]">travel_explore</span>
                       </button>
                       <button onClick={() => handleEditDesign(catalog)} className="w-10 h-10 rounded-full flex items-center justify-center bg-surface-container-low text-on-surface hover:bg-primary hover:text-on-primary transition-colors" title="Editar Diseño">
                         <span className="material-symbols-outlined text-[20px]">brush</span>
                       </button>
                       <button onClick={() => handleEditCatalog(catalog)} className="w-10 h-10 rounded-full flex items-center justify-center bg-surface-container-low text-on-surface hover:bg-surface-container-high transition-colors" title="Configuración">
                         <span className="material-symbols-outlined text-[20px]">settings</span>
                       </button>
                       <button onClick={() => handleShare(catalog)} className="w-10 h-10 rounded-full flex items-center justify-center bg-surface-container-low text-on-surface hover:bg-surface-container-high transition-colors" title="Compartir">
                         <span className="material-symbols-outlined text-[20px]">share</span>
                       </button>
                     </>
                   )}
                   <button onClick={() => handleDelete(catalog.id)} className="w-10 h-10 rounded-full flex items-center justify-center bg-error-container text-on-error-container hover:bg-error hover:text-on-error transition-colors" title="Eliminar">
                     <span className="material-symbols-outlined text-[20px]">delete</span>
                   </button>
                 </div>
            </div>
         ))}
       </div>

       {/* Domain Manager Modal */}
       {isDomainModalOpen && selectedDomainCatalog && (
         <DomainManagerModal 
           isOpen={isDomainModalOpen}
           onClose={() => setIsDomainModalOpen(false)}
           catalogId={selectedDomainCatalog.id}
           catalogData={selectedDomainCatalog}
           onDomainUpdated={handleDomainUpdated}
         />
       )}

       {/* Google SEO Modal */}
       {isSeoModalOpen && selectedSeoCatalog && (
         <GoogleSeoModal 
           isOpen={isSeoModalOpen}
           onClose={() => setIsSeoModalOpen(false)}
           catalogId={selectedSeoCatalog.id}
           catalogData={selectedSeoCatalog}
         />
       )}


       {/* Edit Modal */}
       {showEditModal && editingCatalog && (
         <div className="fixed inset-0 bg-on-background/20 backdrop-blur-sm z-50 flex justify-center items-center p-4">
           <div className="bg-surface-container-lowest rounded-[32px] shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar border border-outline-variant/30">
             <div className="flex justify-between items-center p-6 border-b border-outline-variant/20">
               <h3 className="text-headline-sm font-bold text-on-surface">Configuración de Catálogo</h3>
               <button onClick={() => setShowEditModal(false)} className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors">
                 <span className="material-symbols-outlined">close</span>
               </button>
             </div>
             <form onSubmit={handleUpdateCatalog} className="p-6 space-y-6">
               {/* Banner Acceso Directo a SEO Google */}
               <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/40 border border-blue-200 dark:border-blue-800/50 rounded-2xl flex items-center justify-between gap-4">
                 <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center">
                     <span className="material-symbols-outlined text-blue-600 text-[24px]">travel_explore</span>
                   </div>
                   <div>
                     <h4 className="text-label-md font-bold text-on-surface">¿Quieres que este catálogo aparezca en Google?</h4>
                     <p className="text-body-xs text-on-surface-variant">Configura el título, descripción y envía la solicitud de indexación.</p>
                   </div>
                 </div>
                 <button 
                   type="button"
                   onClick={() => {
                     setShowEditModal(false);
                     handleOpenSeo(editingCatalog);
                   }}
                   className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-label-sm font-bold whitespace-nowrap shadow-sm transition-all hover:scale-105"
                 >
                   Aparecer en Google
                 </button>
               </div>

               <div>
                 <label className="block font-label-md font-bold text-on-surface-variant mb-2">Título *</label>
                  <input readOnly type="text" value={title} onChange={e=>setTitle(e.target.value)} className="w-full p-3.5 bg-surface-container-high opacity-70 text-on-surface border border-outline-variant/30 rounded-xl outline-none cursor-not-allowed" title="El nombre del catálogo no puede ser modificado una vez creado." />
               </div>
                <div>
                  <label className="block font-label-md font-bold text-on-surface-variant mb-2">Descripción *</label>
                  <textarea required value={description} onChange={e=>setDescription(e.target.value)} className="w-full p-3.5 bg-surface-container-low text-on-surface border border-outline-variant/30 rounded-xl outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all h-24 resize-none" />
                </div>

                <div>
                  <label className="block font-label-md font-bold text-on-surface-variant mb-2">Estado del Catálogo *</label>
                  <div className="relative">
                    <select value={status} onChange={e => setStatus(e.target.value)} className="w-full p-3.5 bg-surface-container-low text-on-surface border border-outline-variant/30 rounded-xl outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all appearance-none cursor-pointer">
                      <option value="published">Publicado (Visible al público)</option>
                      <option value="draft">Borrador (Oculto)</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">expand_more</span>
                  </div>
                </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                   <label className="block font-label-md font-bold text-on-surface-variant mb-2">Logo *</label>
                   <div className="border-2 border-dashed border-outline-variant/50 rounded-[20px] p-4 text-center hover:bg-surface-container-low transition-colors cursor-pointer relative overflow-hidden group">
                      <input type="file" accept="image/*" onChange={(e) => handleImageChange(e, setLogo, setLogoPreview)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                      {logoPreview ? (
                        <div className="flex justify-center items-center h-24">
                          <img src={logoPreview} className="h-full object-contain rounded-lg" alt="Logo preview" />
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-24 text-outline group-hover:text-primary transition-colors">
                           <span className="material-symbols-outlined text-[32px] mb-2">image</span>
                           <span className="font-label-md">Subir Logo</span>
                        </div>
                      )}
                   </div>
                 </div>
                 <div>
                   <label className="block font-label-md font-bold text-on-surface-variant mb-2">Portada *</label>
                   <div className="border-2 border-dashed border-outline-variant/50 rounded-[20px] p-4 text-center hover:bg-surface-container-low transition-colors cursor-pointer relative overflow-hidden group">
                      <input type="file" accept="image/*" onChange={(e) => handleImageChange(e, setCoverImage, setCoverPreview)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                      {coverPreview ? (
                        <div className="flex justify-center items-center h-24">
                          <img src={coverPreview} className="w-full h-full object-cover rounded-lg" alt="Cover preview" />
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-24 text-outline group-hover:text-primary transition-colors">
                           <span className="material-symbols-outlined text-[32px] mb-2">wallpaper</span>
                           <span className="font-label-md">Subir Portada</span>
                        </div>
                      )}
                   </div>
                 </div>
               </div>

               <div>
                 <label className="block font-label-md font-bold text-on-surface-variant mb-2">Teléfono de WhatsApp</label>
                 <PhoneInput
                   international
                   defaultCountry="NI"
                   value={phone}
                   onChange={setPhone}
                   className="w-full p-3.5 bg-surface-container-low text-on-surface border border-outline-variant/30 rounded-xl outline-none focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all [&>input]:bg-transparent [&>input]:outline-none"
                 />
               </div>
               
               <div className="flex justify-end gap-3 pt-6 border-t border-outline-variant/20 mt-8">
                 <button type="button" onClick={() => setShowEditModal(false)} className="px-6 py-3 font-label-md font-bold text-on-surface-variant bg-surface-container-low hover:bg-surface-container-high rounded-full transition-colors">Cancelar</button>
                 <button type="submit" disabled={isUpdating} className="px-6 py-3 bg-primary hover:bg-primary/90 text-on-primary rounded-full font-label-md font-bold disabled:opacity-50 transition-colors shadow-sm">
                   {isUpdating ? 'Guardando...' : 'Guardar Cambios'}
                 </button>
               </div>
             </form>
           </div>
         </div>
       )}
    </div>
  );
}
export default CatalogList;

