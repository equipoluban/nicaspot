import React, { useState, useEffect } from 'react';
import { FiGlobe, FiPlus, FiCheck, FiExternalLink, FiShield, FiZap, FiRefreshCw, FiTrash2, FiAlertCircle, FiSettings, FiShuffle } from 'react-icons/fi';
import Swal from 'sweetalert2';
import { apiFetch } from '../services/api';
import DomainManagerModal from '../components/domains/DomainManagerModal';
import { IconGlobe3D, IconShield3D, IconZap3D, IconShuffle3D, IconStore3D } from '../components/ui/Icons3D';

export const MyDomains = () => {
  const [catalogs, setCatalogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCatalogForModal, setSelectedCatalogForModal] = useState(null);
  const [isDomainModalOpen, setIsDomainModalOpen] = useState(false);
  
  // Reasignación
  const [isReassignModalOpen, setIsReassignModalOpen] = useState(false);
  const [sourceCatalog, setSourceCatalog] = useState(null);
  const [targetCatalogId, setTargetCatalogId] = useState('');
  const [reassigning, setReassigning] = useState(false);

  const fetchDomains = async () => {
    setLoading(true);
    try {
      const resp = await apiFetch('domains/my-domains');
      if (resp.success) {
        setCatalogs(resp.data || []);
      }
    } catch (error) {
      console.error("Error al cargar dominios:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDomains();
  }, []);

  const handleOpenDomainManager = (catalog = null) => {
    if (catalog) {
      setSelectedCatalogForModal(catalog);
    } else {
      // Usar el primer catálogo disponible
      const firstCatalog = catalogs.length > 0 ? catalogs[0] : null;
      setSelectedCatalogForModal(firstCatalog);
    }
    setIsDomainModalOpen(true);
  };

  const handleDisconnectDomain = (catalog) => {
    Swal.fire({
      title: `¿Desconectar ${catalog.custom_domain}?`,
      text: `El catálogo "${catalog.name || catalog.title}" volverá a responder bajo su subdominio ${catalog.subdomain}.nicaspotni.com.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, Desconectar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#ef4444'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const resp = await apiFetch('domains/disconnect', {
            method: 'POST',
            body: JSON.stringify({ catalog_id: catalog.id })
          });
          if (resp.success) {
            Swal.fire({ icon: 'success', title: 'Desconectado', text: resp.message });
            fetchDomains();
          } else {
            Swal.fire({ icon: 'error', title: 'Error', text: resp.message });
          }
        } catch (e) {
          Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo desconectar el dominio.' });
        }
      }
    });
  };

  const handleOpenReassignModal = (catalog) => {
    setSourceCatalog(catalog);
    // Filtrar otros catálogos disponibles
    const availableTargets = catalogs.filter(c => c.id !== catalog.id);
    if (availableTargets.length === 0) {
      Swal.fire({
        icon: 'info',
        title: 'Solo tienes 1 catálogo',
        text: 'Crea otro catálogo primero para poder reasignar este dominio.'
      });
      return;
    }
    setTargetCatalogId(availableTargets[0].id);
    setIsReassignModalOpen(true);
  };

  const handleExecuteReassign = async () => {
    if (!sourceCatalog || !targetCatalogId) return;

    setReassigning(true);
    try {
      const resp = await apiFetch('domains/reassign', {
        method: 'POST',
        body: JSON.stringify({
          source_catalog_id: sourceCatalog.id,
          target_catalog_id: targetCatalogId
        })
      });

      if (resp.success) {
        Swal.fire({
          icon: 'success',
          title: '¡Dominio Reasignado!',
          text: resp.message
        });
        setIsReassignModalOpen(false);
        fetchDomains();
      } else {
        Swal.fire({ icon: 'error', title: 'Error', text: resp.message });
      }
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Error al reasignar el dominio.' });
    } finally {
      setReassigning(false);
    }
  };

  // Contadores
  const connectedDomains = catalogs.filter(c => c.custom_domain && c.custom_domain.trim());
  const pendingOrSubdomains = catalogs.filter(c => !c.custom_domain || !c.custom_domain.trim());

  return (
    <div className="min-h-screen p-margin-mobile md:p-margin-desktop bg-background">
      
      {/* Header Principal */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <IconGlobe3D size={44} className="hover:scale-110 transition-transform" />
            <h1 className="text-headline-lg font-bold text-on-surface">Mis Dominios & Marcas</h1>
          </div>
          <p className="text-body-md text-on-surface-variant">
            Gestiona tus dominios personalizados (.com, .store, .shop, .ni), certificados SSL y redirecciones de marca.
          </p>
        </div>

        <button
          onClick={() => handleOpenDomainManager()}
          disabled={loading}
          className="bg-primary hover:bg-primary/90 text-on-primary font-bold py-3 px-6 rounded-full flex items-center gap-2 shadow-sm transition-transform hover:scale-105 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          <FiPlus size={20} />
          <span>{loading ? 'Cargando...' : 'Conectar Dominio'}</span>
        </button>
      </div>

      {/* Métricas / Stats con Iconos 3D */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        
        <div className="bg-surface-container-lowest p-5 rounded-[22px] border border-outline-variant/30 shadow-sm flex items-center gap-4 hover:shadow-md transition">
          <IconGlobe3D size={52} />
          <div>
            <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Dominios Conectados</span>
            <h3 className="text-2xl font-extrabold text-on-surface">{connectedDomains.length}</h3>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded-[22px] border border-outline-variant/30 shadow-sm flex items-center gap-4 hover:shadow-md transition">
          <IconShield3D size={52} />
          <div>
            <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Certificados SSL</span>
            <h3 className="text-2xl font-extrabold text-emerald-600">100% Seguro (HTTPS)</h3>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded-[22px] border border-outline-variant/30 shadow-sm flex items-center gap-4 hover:shadow-md transition">
          <IconZap3D size={52} />
          <div>
            <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Auto-Redirección Activa</span>
            <h3 className="text-2xl font-extrabold text-on-surface">Subdominios Protegidos</h3>
          </div>
        </div>

      </div>

      {/* Listado de Dominios */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(n => (
            <div key={`skel-${n}`} className="bg-surface-container-lowest p-6 rounded-[24px] border border-outline-variant/30 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-200 animate-pulse rounded-full"></div>
                <div>
                  <div className="h-5 bg-gray-200 animate-pulse rounded w-32 mb-2"></div>
                  <div className="h-4 bg-gray-200 animate-pulse rounded w-48"></div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-8 w-24 bg-gray-200 animate-pulse rounded-full"></div>
                <div className="w-10 h-10 bg-gray-200 animate-pulse rounded-full"></div>
              </div>
            </div>
          ))}
        </div>
      ) : connectedDomains.length === 0 && pendingOrSubdomains.length === 0 ? (
        
        /* Empty State */
        <div className="bg-surface-container-lowest rounded-[28px] p-10 border border-outline-variant/30 text-center max-w-2xl mx-auto shadow-sm">
          <div className="flex justify-center mb-6">
            <IconGlobe3D size={80} />
          </div>
          <h3 className="text-xl font-bold text-on-surface mb-2">Aún no tienes ningún catálogo creado</h3>
          <p className="text-sm text-on-surface-variant mb-6">
            Crea tu primer catálogo o tienda online para poder asignarle un dominio propio (.com, .store, .shop, etc.).
          </p>
          <a
            href="/catalogs/create"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-on-primary font-bold rounded-full shadow-md transition hover:scale-105"
          >
            <FiPlus /> Crear Mi Primer Catálogo
          </a>
        </div>
      ) : (

        <div className="space-y-6">

          {/* Sección 1: Dominios Personalizados Oficiales */}
          {connectedDomains.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-headline-sm font-bold text-on-surface flex items-center gap-2">
                  <span>Dominios Personalizados Oficiales</span>
                  <span className="bg-blue-100 text-blue-800 text-xs font-extrabold px-2.5 py-0.5 rounded-full">
                    {connectedDomains.length}
                  </span>
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {connectedDomains.map(cat => (
                  <div 
                    key={cat.id} 
                    className="bg-surface-container-lowest rounded-[24px] p-6 border border-blue-500/30 dark:border-blue-500/20 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Cabecera del Dominio */}
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex items-center gap-3">
                          <IconGlobe3D size={48} />
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-base font-extrabold text-on-surface">{cat.custom_domain}</h3>
                              <span className="bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase flex items-center gap-1">
                                <FiCheck size={12} /> Activo
                              </span>
                            </div>
                            <span className="text-xs text-on-surface-variant">
                              Proveedor: <strong>{cat.domain_provider || 'DNS Externo'}</strong>
                            </span>
                          </div>
                        </div>

                        <a 
                          href={`https://${cat.custom_domain}`} 
                          target="_blank" 
                          rel="noreferrer"
                          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 text-xs font-bold rounded-full transition shadow-sm"
                        >
                          <span>Visitar Web</span>
                          <FiExternalLink size={12} />
                        </a>
                      </div>

                      {/* Información del Catálogo Vinculado */}
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800 mb-4 flex items-center gap-4">
                        <img 
                          src={cat.coverImageUrl || 'https://via.placeholder.com/80'} 
                          alt="cover" 
                          className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700" 
                        />
                        <div className="flex-1 min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                            Catálogo Conectado
                          </span>
                          <h4 className="text-sm font-bold text-on-surface truncate">{cat.name || cat.title}</h4>
                          <p className="text-xs text-on-surface-variant truncate">
                            Subdominio gratuito anulado: <span className="line-through opacity-70">{cat.subdomain}.nicaspotni.com</span>
                          </p>
                        </div>
                      </div>

                      {/* Badges de Seguridad y Redirección */}
                      <div className="flex flex-wrap gap-2 text-xs text-on-surface-variant mb-4">
                        <span className="inline-flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 px-2.5 py-1 rounded-lg font-medium border border-emerald-200 dark:border-emerald-900">
                          <FiShield size={14} /> SSL Seguro (HTTPS)
                        </span>
                        <span className="inline-flex items-center gap-1 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 px-2.5 py-1 rounded-lg font-medium border border-blue-200 dark:border-blue-900">
                          <FiZap size={14} /> Redirección 301 Activa
                        </span>
                      </div>
                    </div>

                    {/* Acciones del Dominio */}
                    <div className="flex items-center justify-between pt-4 border-t border-outline-variant/20 gap-2">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleOpenDomainManager(cat)}
                          className="px-3 py-1.5 bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                          title="Diagnóstico y Verificación DNS"
                        >
                          <FiSettings size={14} />
                          <span>Ajustes DNS</span>
                        </button>
                        
                        {catalogs.length > 1 && (
                          <button
                            onClick={() => handleOpenReassignModal(cat)}
                            className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                            title="Mover este dominio a otro de mis catálogos"
                          >
                            <FiShuffle size={14} />
                            <span>Reasignar</span>
                          </button>
                        )}
                      </div>

                      <button
                        onClick={() => handleDisconnectDomain(cat)}
                        className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                        title="Desconectar y volver a subdominio gratuito"
                      >
                        <FiTrash2 size={14} />
                        <span>Desconectar</span>
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sección 2: Catálogos con Subdominio Gratuito (Oportunidad de Conectar Dominio Propio) */}
          {pendingOrSubdomains.length > 0 && (
            <div className="pt-6">
              <h2 className="text-headline-sm font-bold text-on-surface mb-4 flex items-center gap-2">
                <span>Catálogos con Subdominio Gratuito</span>
                <span className="bg-slate-200 dark:bg-slate-700 text-on-surface text-xs font-extrabold px-2.5 py-0.5 rounded-full">
                  {pendingOrSubdomains.length}
                </span>
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {pendingOrSubdomains.map(cat => (
                  <div 
                    key={cat.id} 
                    className="bg-surface-container-lowest rounded-[24px] p-5 border border-outline-variant/30 shadow-sm flex flex-col justify-between hover:border-outline-variant/60 transition"
                  >
                    <div>
                      <div className="flex items-center gap-3 mb-4">
                        <img 
                          src={cat.coverImageUrl || 'https://via.placeholder.com/80'} 
                          alt="cover" 
                          className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700" 
                        />
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-on-surface truncate">{cat.name || cat.title}</h3>
                          <span className="text-xs text-on-surface-variant font-mono truncate block">
                            {cat.subdomain || cat.slug}.nicaspotni.com
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-on-surface-variant mb-4">
                        Este catálogo utiliza un subdominio gratuito. Puedes conectarle un dominio propio (.com, .store, .shop) para fortalecer tu marca.
                      </p>
                    </div>

                    <button
                      onClick={() => handleOpenDomainManager(cat)}
                      className="w-full py-2.5 px-4 bg-primary/10 hover:bg-primary text-primary hover:text-on-primary text-xs font-bold rounded-xl transition flex items-center justify-center gap-2"
                    >
                      <FiGlobe size={16} />
                      <span>Conectar Dominio</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

      {/* Modal de Gestión de Dominios */}
      {isDomainModalOpen && (
        <DomainManagerModal
          isOpen={isDomainModalOpen}
          onClose={() => setIsDomainModalOpen(false)}
          catalogId={selectedCatalogForModal?.id || (catalogs[0]?.id ?? null)}
          catalogData={selectedCatalogForModal || catalogs[0] || null}
          allCatalogs={catalogs}
          onDomainUpdated={() => {
            fetchDomains();
            setIsDomainModalOpen(false);
          }}
        />
      )}

      {/* Modal de Reasignación de Dominio */}
      {isReassignModalOpen && sourceCatalog && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[28px] shadow-2xl w-full max-w-md p-6 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3 mb-4">
              <IconShuffle3D size={44} />
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Reasignar Dominio</h3>
                <p className="text-xs text-slate-500">{sourceCatalog.custom_domain}</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 mb-4">
              Selecciona a cuál de tus catálogos deseas transferir este dominio personalizado:
            </p>

            <div className="space-y-3 mb-6">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Nuevo Catálogo Destino
              </label>
              <select
                value={targetCatalogId}
                onChange={(e) => setTargetCatalogId(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold outline-none focus:border-indigo-600"
              >
                {catalogs.filter(c => c.id !== sourceCatalog.id).map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name || c.title} ({c.subdomain}.nicaspotni.com)
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsReassignModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleExecuteReassign}
                disabled={reassigning}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition disabled:opacity-50 flex items-center gap-2"
              >
                {reassigning ? <FiRefreshCw className="animate-spin" /> : <FiCheck />}
                <span>{reassigning ? 'Reasignando...' : 'Confirmar Reasignación'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default MyDomains;
