import React, { useState, useEffect } from 'react';
import { useEditor } from '@craftjs/core';
import { getTemplates, templateCategories } from './templateData';
import { FiX, FiPlus, FiLayout, FiCheckCircle, FiLock, FiEye, FiStar } from 'react-icons/fi';
import { createPortal } from 'react-dom';
import { apiFetch } from '../../../services/api';
import Swal from 'sweetalert2';

const PreviewRenderer = ({ element }) => {
  if (!element || !element.props) return null;

  const { is: Component, children, ...props } = element.props;
  const componentName = Component?.name || '';

  const style = {
    padding: props.padding,
    margin: props.margin,
    background: props.background,
    backgroundColor: props.backgroundColor,
    color: props.color || props.textColor,
    fontSize: props.fontSize,
    fontWeight: props.fontWeight,
    textAlign: props.textAlign,
    display: 'flex',
    flexDirection: props.flexDirection || 'column',
    alignItems: props.alignItems || 'stretch',
    justifyContent: props.justifyContent || 'flex-start',
    gap: props.gap,
    borderRadius: props.borderRadius,
    border: props.border,
    width: props.width,
    height: props.height,
    fontFamily: 'sans-serif',
    boxSizing: 'border-box'
  };

  if (componentName === 'Container') {
    return (
      <div style={style}>
        {React.Children.map(children, child => <PreviewRenderer element={child} />)}
      </div>
    );
  }
  if (componentName === 'NavbarComponent') {
    return (
      <div style={{ ...style, width: '100%', display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: '12px 24px', backgroundColor: props.backgroundColor || '#ffffff' }}>
        <div style={{ fontWeight: 'bold', fontSize: '16px', color: props.textColor || '#111827' }}>
          {props.logoText || 'MiTienda'}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '13px', color: props.textColor || '#4b5563' }}>
          {(props.links || []).slice(0, 3).map((l, i) => (
            <span key={i} style={{ opacity: 0.85 }}>{l.label}</span>
          ))}
          {props.showButton && (
            <span style={{ 
              backgroundColor: props.buttonBgColor || '#2563eb', 
              color: props.buttonTextColor || '#ffffff', 
              padding: '4px 10px', 
              borderRadius: '6px', 
              fontSize: '11px', 
              fontWeight: 'bold' 
            }}>
              {props.buttonText || 'Botón'}
            </span>
          )}
        </div>
      </div>
    );
  }
  if (componentName === 'IconComponent') {
    return (
      <div style={{ ...style, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
        <FiStar size={props.size || 24} color={props.color || '#3b82f6'} />
      </div>
    );
  }
  if (componentName === 'ProductGridComponent') {
    return (
      <div style={{ ...style, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', width: '100%', padding: '10px' }}>
        {[1, 2, 3].map((item) => (
          <div key={item} style={{ background: '#ffffff', borderRadius: '8px', border: '1px solid #e5e7eb', padding: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: '100%', height: '60px', background: '#f3f4f6', borderRadius: '6px', marginBottom: '8px' }}></div>
            <div style={{ width: '80%', height: '8px', background: '#d1d5db', borderRadius: '4px', marginBottom: '4px' }}></div>
            <div style={{ width: '40%', height: '8px', background: '#3b82f6', borderRadius: '4px' }}></div>
          </div>
        ))}
      </div>
    );
  }
  if (componentName === 'SpacerComponent') {
    return <div style={{ height: props.height || '30px', width: '100%' }}></div>;
  }
  if (componentName === 'HeadingComponent' || componentName === 'TextComponent') {
    return <div style={{ ...style, lineHeight: props.lineHeight || '1.2' }}>{props.text}</div>;
  }
  if (componentName === 'ButtonComponent') {
    return <div style={{ ...style, display: 'inline-block' }}>{props.text}</div>;
  }
  if (componentName === 'ImageComponent') {
    return <img src={props.imageUrl} style={{ ...style, objectFit: 'cover' }} alt="preview" />;
  }
  if (componentName === 'DividerComponent') {
    return <div style={{ ...style, borderBottom: `2px solid ${props.color || '#e5e7eb'}`, width: props.width || '100%' }}></div>;
  }
  if (componentName === 'CarouselComponent') {
    const previewImage = props.images && props.images.length > 0 
      ? (props.images[0].url || props.images[0]) 
      : null;
      
    return (
      <div style={{ ...style, position: 'relative', background: '#e5e7eb', display: 'block', overflow: 'hidden', height: props.height || '300px', padding: 0 }}>
        {previewImage ? (
          <img src={previewImage} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} alt="carousel preview" />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#9ca3af', fontWeight: 'bold' }}>Carousel</span>
          </div>
        )}
      </div>
    );
  }

  if (componentName === 'GridComponent') {
    return (
      <div style={{ ...style, display: 'grid', gridTemplateColumns: `repeat(${props.colsDesktop || 3}, 1fr)`, gap: `${props.gap || 16}px`, width: '100%' }}>
        {React.Children.map(children, child => <PreviewRenderer element={child} />)}
      </div>
    );
  }

  return (
    <div style={style}>
      {React.Children.map(children, child => <PreviewRenderer element={child} />)}
    </div>
  );
};

const PREVIEW_INJECTION_SCRIPT = `
<script>
  document.addEventListener('click', function(e) {
    const link = e.target.closest('a');
    if (link) {
      e.preventDefault();
    }
  }, true);
</script>
`;

export const TemplateLibraryModal = ({ isOpen, onClose, catalog }) => {
  const { actions, query } = useEditor();
  const [activeTab, setActiveTab] = useState(templateCategories[0]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [htmlTemplates, setHtmlTemplates] = useState([]);
  const [hasSubscription, setHasSubscription] = useState(false);
  const [previewHtml, setPreviewHtml] = useState(null);

  useEffect(() => {
    if (isOpen) {
      const loadCatalogData = async () => {
        try {
          if (catalog?.products && Array.isArray(catalog.products) && catalog.products.length > 0) {
            setProducts(catalog.products);
          } else {
            apiFetch('products?limit=50').then(resp => {
              if (resp && resp.success && Array.isArray(resp.data)) setProducts(resp.data);
            }).catch(e => console.error('Error fetching products:', e));
          }

          if (catalog?.categories && Array.isArray(catalog.categories) && catalog.categories.length > 0) {
            setCategories(catalog.categories);
          } else {
            apiFetch('categories').then(catResp => {
              if (catResp && catResp.success && Array.isArray(catResp.data)) setCategories(catResp.data);
            }).catch(e => console.error('Error fetching categories:', e));
          }

          apiFetch('users/me').then(profileResp => {
            if (profileResp.success && profileResp.data.subscription) {
              setHasSubscription(true);
            }
          }).catch(e => console.error('Error fetching profile:', e));

          apiFetch('html-templates').then(htmlResp => {
            if (htmlResp.success && Array.isArray(htmlResp.data)) {
              setHtmlTemplates(htmlResp.data);
            }
          }).catch(e => console.error('Error fetching html-templates:', e));
          
        } catch (e) {
          console.error("Error loading catalog data for template preview:", e);
        }
      };
      loadCatalogData();
    }
  }, [isOpen, catalog]);

  if (!isOpen) return null;

  const insertTemplate = (template) => {
    if (template.isPremium && !hasSubscription) {
        Swal.fire({
            icon: 'warning',
            title: 'Suscripción Requerida',
            text: 'Para usar esta plantilla premium, necesitas una suscripción activa.',
            confirmButtonText: 'Ver Planes',
            showCancelButton: true,
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                window.location.href = '/planes';
            }
        });
        return;
    }

    try {
      const nodeTree = query.parseReactElement(template.element).toNodeTree();
      actions.addNodeTree(nodeTree, 'ROOT');
      onClose();
    } catch (error) {
      console.error("Error inserting template:", error);
      alert("Hubo un error al insertar la plantilla.");
    }
  };

  const insertHtmlTemplate = async (templateId) => {
      if (!hasSubscription) {
          Swal.fire({
              icon: 'warning',
              title: 'Suscripción Requerida',
              text: 'Para usar estas plantillas premium, necesitas una suscripción activa.',
              confirmButtonText: 'Ver Planes'
          }).then((result) => {
              if (result.isConfirmed) {
                  window.location.href = '/subscription';
              }
          });
          return;
      }

      try {
          const resp = await apiFetch(`html-templates/${templateId}`);
          if (resp.success && resp.data) {
              const htmlContent = resp.data.html_content;
              const updateResp = await apiFetch(`catalogs/${catalog.id}`, {
                  method: 'PUT',
                  body: JSON.stringify({
                      html_template_content: htmlContent
                  })
              });
              
              if (updateResp.success) {
                  Swal.fire({
                      icon: 'success',
                      title: 'Plantilla Aplicada',
                      text: 'La plantilla ha sido aplicada exitosamente. Recargando...',
                      timer: 1500,
                      showConfirmButton: false
                  }).then(() => {
                      window.location.reload();
                  });
              } else {
                  Swal.fire('Error', 'No se pudo aplicar la plantilla', 'error');
              }
          }
      } catch (error) {
          console.error(error);
          Swal.fire('Error', 'Error al cargar la plantilla', 'error');
      }
  };

  const renderPreview = (template) => {
    return (
      <div className="w-full h-full overflow-hidden flex items-start justify-center bg-gray-100 relative">
        <div style={{ transform: 'scale(0.35)', transformOrigin: 'top center', width: '1200px', position: 'absolute', top: '10px', display: 'flex', flexDirection: 'column', pointerEvents: 'none' }}>
           <PreviewRenderer element={template.element} />
        </div>
      </div>
    );
  };

  const templates = getTemplates(catalog?.name || catalog?.title || 'MiTienda', products, categories);
  const filteredTemplates = templates.filter(t => t.category === activeTab);
  
  const currentHtmlTemplates = activeTab === 'Páginas' ? htmlTemplates : [];

  const modalContent = (
    <>
      <div className="fixed inset-0 z-[999999] flex items-center justify-center bg-black bg-opacity-50" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}>
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden">
          
          {/* Header */}
          <div className="flex justify-between items-center p-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center gap-3">
              <FiLayout className="text-primary" size={24} />
              <div>
                <h2 className="text-xl font-bold text-gray-800">Librería de Plantillas Premium</h2>
                {products.length > 0 ? (
                  <p className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                    <FiCheckCircle size={13} /> Sincronizado automáticamente con tus {products.length} productos
                  </p>
                ) : (
                  <p className="text-xs text-gray-500">Inserta bloques estilizados y personalízalos</p>
                )}
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors">
              <FiX size={24} />
            </button>
          </div>

          {/* Content */}
          <div className="flex flex-1 overflow-hidden">
            
            {/* Sidebar Tabs */}
            <div className="w-52 bg-gray-50 border-r border-gray-200 flex flex-col p-4 gap-2 overflow-y-auto custom-scrollbar">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 shrink-0">Categorías</p>
              {templateCategories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveTab(cat)}
                  className={`text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors shrink-0 ${
                    activeTab === cat 
                      ? 'bg-primary text-white shadow-md' 
                      : 'text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Templates Grid */}
            <div className="flex-1 overflow-y-auto p-6 bg-gray-100">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* HTML Templates */}
                {currentHtmlTemplates.map(template => (
                  <div key={`html-${template.id}`} className={`bg-white rounded-lg shadow-sm border ${template.is_premium ? 'border-purple-300' : 'border-gray-200'} overflow-hidden flex flex-col hover:shadow-lg transition-shadow group relative`}>
                    {template.is_premium && (
                      <div className="absolute top-2 right-2 z-10 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-sm flex items-center gap-1">
                        <FiStar size={12} className="text-yellow-400" fill="currentColor" /> PRO
                      </div>
                    )}
                    <div className="h-48 bg-gray-50 flex items-center justify-center border-b border-gray-100 relative overflow-hidden">
                      <div className="w-full h-full relative group cursor-pointer" onClick={() => insertHtmlTemplate(template.id)}>
                        {template.html_content ? (
                           <div className="w-full h-full relative pointer-events-none bg-white overflow-hidden">
                             <iframe 
                               srcDoc={template.html_content} 
                               style={{ transform: 'scale(0.35)', transformOrigin: 'top left', width: '285%', height: '285%', border: 'none' }}
                               tabIndex="-1"
                               title={`preview-${template.id}`}
                               sandbox="allow-scripts allow-same-origin"
                             />
                           </div>
                        ) : (
                           <img src={template.thumbnail_url || `https://placehold.co/400x300/f0f3ff/00174d?text=${encodeURIComponent(template.name)}`} alt={template.name} className="w-full h-full object-cover" />
                        )}
                        
                        <div className="absolute inset-0 bg-white bg-opacity-90 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity p-2 text-center border-2 border-primary">
                           <span className="font-bold text-sm text-gray-800 mb-1 leading-tight">{template.name}</span>
                           <span className="text-[10px] uppercase tracking-widest text-primary mb-3">{template.category}</span>
                           <button className="bg-primary text-white text-xs font-bold py-1.5 px-4 rounded-full flex items-center gap-1">
                             {template.is_premium && !hasSubscription ? <FiLock size={12}/> : <FiPlus size={12}/>} 
                             {template.is_premium && !hasSubscription ? 'No Disponible (Premium)' : 'Aplicar Diseño'}
                           </button>
                           <button onClick={(e) => { e.stopPropagation(); setPreviewHtml(template.html_content + PREVIEW_INJECTION_SCRIPT); }} className="bg-white text-primary border border-primary text-xs font-bold py-1.5 px-4 rounded-full flex items-center gap-1 mt-2">
                             <FiEye size={12}/> Previsualizar
                           </button>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 flex justify-between items-center">
                      <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                          {template.name}
                      </h3>
                      <div className="flex gap-2">
                        <button 
                          onClick={(e) => { e.stopPropagation(); setPreviewHtml(template.html_content + PREVIEW_INJECTION_SCRIPT); }}
                          className="text-gray-500 hover:text-gray-800 p-1"
                          title="Previsualizar"
                        >
                          <FiEye size={16}/>
                        </button>
                        <button 
                          onClick={() => insertHtmlTemplate(template.id)}
                          className="text-primary hover:text-primary text-sm font-medium flex items-center gap-1"
                        >
                          {template.is_premium && !hasSubscription ? <FiLock size={14}/> : 'Usar'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {/* CraftJS Templates */}
                {filteredTemplates.map(template => (
                  <div key={template.id} className={`bg-white rounded-lg shadow-sm border ${template.isPremium ? 'border-purple-300' : 'border-gray-200'} overflow-hidden flex flex-col hover:shadow-lg transition-shadow group relative`}>
                    {template.isPremium && (
                      <div className="absolute top-2 right-2 z-10 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-sm flex items-center gap-1">
                        <FiStar size={12} className="text-yellow-400" fill="currentColor" /> PRO
                      </div>
                    )}
                    <div className="h-48 bg-gray-50 flex items-center justify-center border-b border-gray-100 p-4 relative overflow-hidden">
                      <div className="w-full h-full relative group cursor-pointer" onClick={() => insertTemplate(template)}>
                        {renderPreview(template)}
                        
                        <div className="absolute inset-0 bg-white bg-opacity-90 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity p-2 text-center border-2 border-primary">
                           <span className="font-bold text-sm text-gray-800 mb-1 leading-tight">{template.name}</span>
                           <span className="text-[10px] uppercase tracking-widest text-primary mb-3">{template.category}</span>
                           <button className={`text-white text-xs font-bold py-1.5 px-4 rounded-full flex items-center gap-1 ${template.isPremium && !hasSubscription ? 'bg-gray-500' : 'bg-primary'}`}>
                             {template.isPremium && !hasSubscription ? <FiLock size={12}/> : <FiPlus size={12}/>}
                             {template.isPremium && !hasSubscription ? 'Bloqueado (PRO)' : 'Insertar'}
                           </button>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 flex justify-between items-center">
                      <h3 className="font-semibold text-gray-800 text-sm truncate pr-2" title={template.name}>
                        {template.name}
                      </h3>
                      <button 
                        onClick={() => insertTemplate(template)}
                        className={`text-sm font-medium flex items-center gap-1 ${template.isPremium && !hasSubscription ? 'text-gray-400 hover:text-gray-600' : 'text-primary hover:text-primary-dark'}`}
                      >
                        {template.isPremium && !hasSubscription ? <><FiLock size={14}/> Usar</> : 'Usar'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
      
      {/* Preview Modal */}
      {previewHtml && (
        <div className="fixed inset-0 z-[9999999] bg-black bg-opacity-90 flex flex-col items-center justify-center p-6">
          <div className="w-full max-w-7xl h-[95vh] bg-white rounded-2xl overflow-hidden flex flex-col relative shadow-2xl border border-gray-200">
            <div className="flex justify-between items-center p-4 border-b border-gray-200 bg-gray-50 shadow-sm z-10">
              <div className="flex items-center gap-2 text-gray-700 font-bold text-lg">
                <FiEye size={24} className="text-primary" /> Vista Previa de Plantilla
              </div>
              <button onClick={() => setPreviewHtml(null)} className="p-2 bg-gray-200 text-gray-600 hover:text-red-600 hover:bg-red-100 rounded-full transition-colors focus:outline-none">
                <FiX size={24} />
              </button>
            </div>
            <div className="flex-1 w-full bg-gray-100 relative">
              <iframe
                srcDoc={previewHtml}
                className="w-full h-full border-0 absolute inset-0"
                title="Preview Template"
                sandbox="allow-scripts allow-same-origin"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );

  return createPortal(modalContent, document.body);
};
