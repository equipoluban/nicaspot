import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEditor } from '@craftjs/core';
import { FiArrowLeft, FiMonitor, FiSmartphone, FiTablet, FiEye, FiSave, FiCheck, FiSettings, FiLayout, FiGlobe, FiEyeOff, FiCornerUpLeft, FiCornerUpRight } from 'react-icons/fi';
import Swal from 'sweetalert2';
import { apiFetch } from '../../../services/api';
import { ThemeSettingsPanel } from '../ThemeSettingsPanel';
import { TemplateLibraryModal } from '../templates/TemplateLibraryModal';
import { PublishModal } from './PublishModal';
import GoogleSeoModal from '../../seo/GoogleSeoModal';
import DomainManagerModal from '../../domains/DomainManagerModal';

export const Topbar = ({ title, setTitle, device, setDevice, catalog }) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { query, actions, canUndo, canRedo } = useEditor((state, query) => ({
    canUndo: query.history.canUndo(),
    canRedo: query.history.canRedo(),
  }));
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');
  const [isThemePanelOpen, setIsThemePanelOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isSeoModalOpen, setIsSeoModalOpen] = useState(false);
  const [isDomainModalOpen, setIsDomainModalOpen] = useState(false);
  const [lastSaved, setLastSaved] = useState(new Date());
  const [publishStatus, setPublishStatus] = useState(catalog?.status || 'draft');
  const [slug, setSlug] = useState(catalog?.slug || '');
  const [subdomain, setSubdomain] = useState(catalog?.subdomain || '');
  const [customDomain, setCustomDomain] = useState(catalog?.custom_domain || '');
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);

  
  const lastSerializedLayout = useRef('');


  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName) || e.target.isContentEditable) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          if (canRedo) actions.history.redo();
        } else {
          if (canUndo) actions.history.undo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        if (canRedo) actions.history.redo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [actions.history, canUndo, canRedo]);

  // Extrae el logo del NavbarComponent desde el layout serializado
  const extractLogoFromLayout = (jsonStr) => {
    try {
      const parsed = JSON.parse(jsonStr);
      for (const nodeId of Object.keys(parsed)) {
        const node = parsed[nodeId];
        if (
          node?.type?.resolvedName === 'NavbarComponent' ||
          node?.type === 'NavbarComponent'
        ) {
          if (node.props?.logoUrl) return node.props.logoUrl;
        }
      }
    } catch (e) {}
    return null;
  };

  // Auto-save cada 10 segundos
  useEffect(() => {
    const interval = setInterval(async () => {
      if (!catalog?.id) return;
      
      const jsonStr = query.serialize();
      // Solo guardar si hubo cambios reales o el título cambió
      if (jsonStr === lastSerializedLayout.current && !title) return;
      
      try {
        const logoUrl = extractLogoFromLayout(jsonStr);
        const payload = {
          name: title,
          layout_data: jsonStr,
          ...(logoUrl ? { logo_url: logoUrl } : {})
        };
        await apiFetch(`catalogs/${catalog.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        lastSerializedLayout.current = jsonStr;
        setLastSaved(new Date());
      } catch (error) {
        console.error("Error en auto-guardado", error);
      }
    }, 10000);
    
    return () => clearInterval(interval);
  }, [catalog?.id, query, title]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const jsonStr = query.serialize();
      const logoUrl = extractLogoFromLayout(jsonStr);
      const payload = {
        name: title,
        layout_data: jsonStr,
        ...(logoUrl ? { logo_url: logoUrl } : {})
      };
      await apiFetch(`catalogs/${catalog.id}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      setSaveStatus('success');
      setLastSaved(new Date());
      setTimeout(() => setSaveStatus(''), 2000);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async (config) => {
    setSaving(true);
    try {
      const resp = await apiFetch(`catalogs/${catalog.id}/publish`, {
        method: 'POST',
        body: JSON.stringify(config)
      });
      if (resp.success) {
        setPublishStatus('published');
        setSlug(resp.data.slug);
        setSubdomain(resp.data.subdomain || '');
        setCustomDomain(resp.data.custom_domain || '');
        
        let publicUrl = `/catalogo/${resp.data.slug}`;
        if (resp.data.custom_domain) {
          publicUrl = `http://${resp.data.custom_domain}`;
        } else if (resp.data.subdomain) {
          const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
          const port = window.location.port ? `:${window.location.port}` : '';
          publicUrl = isLocal ? `http://${resp.data.subdomain}.localhost${port}` : `https://${resp.data.subdomain}.nicaspotni.com`;
        }
        
        
        if (resp.data.review_status === 'pending_review') {
          Swal.fire("En Revisión", "El catálogo ha sido enviado a revisión. Te notificaremos cuando sea aprobado para que sea visible al público.", "info");
        } else {
          Swal.fire("¡Publicado!", `Tu catálogo es público en: ${publicUrl}`, "success");
        }
        setIsPublishModalOpen(false);
      } else {
        throw new Error(resp.message);
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Error", error.message || "No se pudo publicar el catálogo.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleUnpublish = async () => {
    setSaving(true);
    try {
      const resp = await apiFetch(`catalogs/${catalog.id}/unpublish`, {
        method: 'POST'
      });
      if (resp.success) {
        Swal.fire("Despublicado", "El catálogo volvió a ser borrador privado.", "info");
        setPublishStatus('draft');
      } else {
        throw new Error(resp.message);
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "No se pudo despublicar.", "error");
    } finally {
      setSaving(false);
    }
  };

  const getPublicUrl = () => {
    if (customDomain) {
      return `http://${customDomain}`;
    }
    if (subdomain) {
      const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      const port = window.location.port ? `:${window.location.port}` : '';
      return isLocal ? `http://${subdomain}.localhost${port}` : `https://${subdomain}.nicaspotni.com`;
    }
    return `/catalogo/${slug}`;
  };

  return (
    <div className="flex flex-col w-full bg-white shadow-sm z-[200] relative shrink-0">
      {/* ROW 1: Navegacin y Acciones Principales */}
      <div className="h-14 border-b border-gray-200 flex items-center justify-between px-4">
        <div className="flex items-center gap-3 shrink-0">
          <button 
            onClick={() => navigate('/catalogs')} 
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 hover:text-gray-900 rounded-lg text-sm font-semibold transition border border-gray-200 shadow-sm"
            title="Regresar a Mis Catǭlogos"
          >
            <FiArrowLeft size={16} />
            <span>Regresar</span>
          </button>
          <div className="h-5 w-px bg-gray-300 mx-1 hidden sm:block"></div>
          <input 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-base sm:text-lg font-bold text-gray-800 border-none outline-none focus:ring-0 bg-transparent w-40 sm:w-60 truncate hover:bg-gray-50 focus:bg-white rounded px-2 py-0.5"
            placeholder="Nombre del Catǭlogo"
          />
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs text-gray-400 hidden lg:inline-block whitespace-nowrap">
            Auto-guardado: {lastSaved.toLocaleTimeString()}
          </span>

          {publishStatus === 'published' ? (
            <div className="flex gap-2">
              <button 
                onClick={() => window.open(getPublicUrl(), '_blank')}
                className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg shadow-sm text-sm font-medium transition-colors"
              >
                <FiGlobe /> <span className="hidden sm:inline">Ver</span>
              </button>
              <button 
                onClick={handleUnpublish}
                disabled={saving}
                className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1.5 rounded-lg shadow text-sm font-medium transition-colors disabled:opacity-50"
              >
                <FiEyeOff /> <span className="hidden sm:inline">Ocultar</span>
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setIsPublishModalOpen(true)}
              disabled={saving}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-1.5 rounded-lg shadow text-sm font-medium transition-colors disabled:opacity-50"
            >
              <FiGlobe /> <span className="hidden sm:inline">{catalog?.review_status !== 'approved' ? 'Enviar a Revisin' : 'Publicar'}</span>
            </button>
          )}

          <button 
            onClick={handleSave}
            disabled={saving}
            className="flex items-center space-x-1 bg-primary text-white px-4 py-1.5 rounded-lg font-medium hover:bg-primary/90 transition disabled:bg-primary/50 shadow-sm"
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : saveStatus === 'success' ? (
              <FiCheck size={18} />
            ) : (
              <FiSave size={18} />
            )}
            <span className="hidden sm:inline">{saving ? 'Guardando...' : saveStatus === 'success' ? 'Guardado' : 'Guardar'}</span>
          </button>
        </div>
      </div>

      {/* ROW 2: Herramientas del Editor */}
      <div className="h-12 bg-gray-50 border-b border-gray-200 flex items-center justify-between px-4 overflow-x-auto hide-scrollbar gap-4">
        
        <div className="flex items-center gap-4 shrink-0">
          {/* Undo / Redo */}
          <div className="flex bg-gray-200/60 rounded p-1 gap-1">
            <button 
              onClick={() => actions.history.undo()}
              disabled={!canUndo}
              className={`p-1.5 rounded transition ${!canUndo ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:text-gray-800 hover:bg-white shadow-sm'}`}
              title="Deshacer (Ctrl+Z)"
            >
              <FiCornerUpLeft size={16} />
            </button>
            <button 
              onClick={() => actions.history.redo()}
              disabled={!canRedo}
              className={`p-1.5 rounded transition ${!canRedo ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:text-gray-800 hover:bg-white shadow-sm'}`}
              title="Rehacer (Ctrl+Y)"
            >
              <FiCornerUpRight size={16} />
            </button>
          </div>

          {/* Devices */}
          <div className="flex bg-gray-200/60 rounded p-1 gap-1">
            <button 
              onClick={() => setDevice('desktop')}
              className={`p-1.5 rounded transition ${device === 'desktop' ? 'bg-white shadow text-primary' : 'text-gray-500 hover:text-gray-800'}`}
              title="Escritorio"
            >
              <FiMonitor size={16} />
            </button>
            <button 
              onClick={() => setDevice('tablet')}
              className={`p-1.5 rounded transition ${device === 'tablet' ? 'bg-white shadow text-primary' : 'text-gray-500 hover:text-gray-800'}`}
              title="Tablet"
            >
              <FiTablet size={16} />
            </button>
            <button 
              onClick={() => setDevice('mobile')}
              className={`p-1.5 rounded transition ${device === 'mobile' ? 'bg-white shadow text-primary' : 'text-gray-500 hover:text-gray-800'}`}
              title="Mvil"
            >
              <FiSmartphone size={16} />
            </button>
          </div>
        </div>

        {/* Herramientas de Configuracin */}
        <div className="flex items-center gap-2 shrink-0">
          <button 
            onClick={() => setIsDomainModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1 text-sm font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded transition shadow-sm"
            title="Dominio Propio (Comprar o Conectar)"
          >
            <FiGlobe size={14} className="text-indigo-600" />
            <span className="hidden sm:inline">Dominio</span>
          </button>

          <button 
            onClick={() => setIsSeoModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1 text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded transition shadow-sm"
            title="Aparecer en Google (SEO & Indexacin)"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
            <span className="hidden sm:inline">Google SEO</span>
          </button>

          <button 
            onClick={() => setIsTemplateModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1 text-sm font-medium text-white bg-primary hover:bg-primary/90 rounded transition shadow-sm"
            title="Plantillas Pre-diseadas"
          >
            <FiLayout size={14} /> <span className="hidden sm:inline">Plantillas</span>
          </button>

          <button 
            onClick={() => setIsThemePanelOpen(!isThemePanelOpen)}
            className="flex items-center gap-1.5 px-3 py-1 text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 border border-gray-200 rounded transition shadow-sm"
            title="Estilos Globales"
          >
            <FiSettings size={14} /> <span className="hidden sm:inline">Estilos</span>
          </button>
          
          <button className="p-1.5 text-gray-500 hover:text-primary hover:bg-primary/10 rounded transition" title="Previsualizar">
            <FiEye size={16} />
          </button>
        </div>
      </div>
      
      <ThemeSettingsPanel isOpen={isThemePanelOpen} onClose={() => setIsThemePanelOpen(false)} />
      <TemplateLibraryModal isOpen={isTemplateModalOpen} onClose={() => setIsTemplateModalOpen(false)} catalog={catalog} />
      <PublishModal 
        isOpen={isPublishModalOpen}
        onClose={() => setIsPublishModalOpen(false)}
        onPublish={handlePublish}
        initialSlug={slug}
        initialSubdomain={catalog?.subdomain}
        initialCustomDomain={catalog?.custom_domain}
        saving={saving}
      />
      {isSeoModalOpen && (
        <GoogleSeoModal
          isOpen={isSeoModalOpen}
          onClose={() => setIsSeoModalOpen(false)}
          catalogId={catalog?.id}
          catalogData={catalog}
        />
      )}
      {isDomainModalOpen && (
        <DomainManagerModal
          isOpen={isDomainModalOpen}
          onClose={() => setIsDomainModalOpen(false)}
          catalogId={catalog?.id}
          catalogData={catalog}
          onDomainUpdated={(dom) => setCustomDomain(dom)}
        />
      )}
    </div>
  );
};

