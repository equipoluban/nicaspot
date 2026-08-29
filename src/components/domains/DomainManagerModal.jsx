import React, { useState, useEffect } from 'react';
import { FiGlobe, FiX, FiCheck, FiSearch, FiCopy, FiExternalLink, FiAlertCircle, FiShield, FiZap, FiRefreshCw, FiTrash2 } from 'react-icons/fi';
import Swal from 'sweetalert2';
import { apiFetch } from '../../services/api';
import { IconGlobe3D, IconShield3D, IconZap3D, IconStore3D } from '../ui/Icons3D';
import DomainCheckoutModal from './DomainCheckoutModal';

export const DomainManagerModal = ({ isOpen, onClose, catalogId, catalogData, allCatalogs = [], onDomainUpdated }) => {
  // Resolver el catalog ID inicial de forma robusta
  const resolveInitialCatalogId = () => {
    if (catalogId) return catalogId;
    if (allCatalogs && allCatalogs.length > 0) return allCatalogs[0].id;
    if (catalogData?.id) return catalogData.id;
    return null;
  };

  const [catalogsList, setCatalogsList] = useState(
    allCatalogs && allCatalogs.length > 0 ? allCatalogs : (catalogData ? [catalogData] : [])
  );
  const [selectedCatalogId, setSelectedCatalogId] = useState(resolveInitialCatalogId);

  // Cargar catálogos si no vienen provistos o actualizar cuando cambia la prop
  useEffect(() => {
    if (allCatalogs && allCatalogs.length > 0) {
      setCatalogsList(allCatalogs);
      // Actualizar selectedCatalogId si aún no hay uno válido
      setSelectedCatalogId(prev => {
        if (prev) return prev;
        return catalogId || allCatalogs[0].id;
      });
    } else if (isOpen && catalogData) {
      setCatalogsList([catalogData]);
      setSelectedCatalogId(catalogData.id);
    } else if (isOpen) {
      // Fallback: cargar directamente desde la API
      apiFetch('catalogs').then(res => {
        if (res.success && res.data && res.data.length > 0) {
          setCatalogsList(res.data);
          setSelectedCatalogId(prev => prev || catalogId || res.data[0].id);
        }
      }).catch(() => {});
    }
  }, [isOpen, allCatalogs, catalogId, catalogData]);

  // Re-sincronizar cuando el modal se abre con un catálogo diferente
  useEffect(() => {
    if (isOpen && catalogId) {
      setSelectedCatalogId(catalogId);
    }
  }, [isOpen, catalogId]);

  const activeCatalog = 
    catalogsList.find(c => String(c.id) === String(selectedCatalogId)) ||
    catalogData ||
    catalogsList[0] ||
    null;

  const currentCustomDomain = activeCatalog?.custom_domain || '';
  const currentSubdomain = activeCatalog?.subdomain || activeCatalog?.slug || '';
  // effectiveCatalogId: siempre priorizar el catálogo activo, luego los fallbacks
  const effectiveCatalogId = activeCatalog?.id ?? catalogId ?? selectedCatalogId ?? null;

  const [activeTab, setActiveTab] = useState(currentCustomDomain ? 'connected' : 'connect');
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [checkoutItem, setCheckoutItem] = useState(null); // Dominio seleccionado para checkout
  
  // Conectar externo
  const [externalDomain, setExternalDomain] = useState('');
  const [verifyingDns, setVerifyingDns] = useState(false);
  const [dnsCheckResult, setDnsCheckResult] = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [copiedField, setCopiedField] = useState(null);

  const expectedServerIp = '2.25.100.67';
  const expectedCname = 'cname.nicaspotni.com';

  useEffect(() => {
    if (isOpen) {
      if (currentCustomDomain) {
        setActiveTab('connected');
      } else {
        setActiveTab('connect');
      }
      setDnsCheckResult(null);
      setSearchResults([]);
    }
  }, [isOpen, currentCustomDomain, selectedCatalogId]);


  if (!isOpen) return null;



  const copyToClipboard = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Buscar disponibilidad de dominios
  const handleSearchDomains = async (e) => {
    if (e) e.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;

    setSearching(true);
    try {
      const resp = await apiFetch(`domains/check-availability?query=${encodeURIComponent(query)}`);
      if (resp.success) {
        setSearchResults(resp.data || []);
      } else {
        Swal.fire({ icon: 'error', title: 'Error', text: resp.message || 'No se pudo verificar disponibilidad.' });
      }
    } catch (err) {
      console.error(err);
      Swal.fire({ icon: 'error', title: 'Error', text: err.message || 'Error al consultar disponibilidad de dominios.' });
    } finally {
      setSearching(false);
    }
  };

  // Abrir checkout de pago para el dominio seleccionado
  const handlePurchaseDomain = (item) => {
    setCheckoutItem(item);
  };

  // Verificar DNS en tiempo real
  const handleVerifyDns = async () => {
    const domain = externalDomain.trim();
    if (!domain) {
      Swal.fire({ icon: 'warning', title: 'Dominio Requerido', text: 'Por favor ingresa el dominio a verificar.' });
      return;
    }

    setVerifyingDns(true);
    setDnsCheckResult(null);
    try {
      const resp = await apiFetch('domains/verify-dns', {
        method: 'POST',
        body: JSON.stringify({
          domain: domain,
          catalog_id: effectiveCatalogId
        })
      });
      setDnsCheckResult(resp);
    } catch (err) {
      console.error(err);
      Swal.fire({ icon: 'error', title: 'Error', text: 'Error al contactar con el servidor DNS.' });
    } finally {
      setVerifyingDns(false);
    }
  };

  // Conectar Dominio Externo
  const handleConnectExternal = async () => {
    const domain = externalDomain.trim();
    if (!domain) return;

    setConnecting(true);
    try {
      const resp = await apiFetch('domains/connect', {
        method: 'POST',
        body: JSON.stringify({
          catalog_id: effectiveCatalogId,
          domain: domain
        })
      });

      if (resp.success) {
        Swal.fire({
          icon: 'success',
          title: '¡Dominio Conectado!',
          text: resp.message
        });
        if (onDomainUpdated) onDomainUpdated(domain);
        onClose();
      } else {
        Swal.fire({ icon: 'error', title: 'No se pudo conectar', text: resp.message });
      }
    } catch (err) {
      console.error(err);
      Swal.fire({ icon: 'error', title: 'Error', text: 'Error al guardar el dominio.' });
    } finally {
      setConnecting(false);
    }
  };

  // Desconectar Dominio
  const handleDisconnect = () => {
    Swal.fire({
      title: '¿Desconectar Dominio?',
      text: 'Al desconectar este dominio, tu catálogo volverá a funcionar únicamente con tu subdominio gratuito de NicaSpot.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, Desconectar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#ef4444'
    }).then(async (result) => {
      if (result.isConfirmed) {
        setDisconnecting(true);
        try {
          const resp = await apiFetch('domains/disconnect', {
            method: 'POST',
            body: JSON.stringify({ catalog_id: effectiveCatalogId })
          });
          if (resp.success) {
            Swal.fire({ icon: 'success', title: 'Desconectado', text: resp.message });
            if (onDomainUpdated) onDomainUpdated('');
            onClose();
          } else {
            Swal.fire({ icon: 'error', title: 'Error', text: resp.message });
          }
        } catch (e) {
          Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo desconectar el dominio.' });
        } finally {
          setDisconnecting(false);
        }
      }
    });
  };

  return (
    <>
      {/* Checkout de pago — se muestra encima del domain manager */}
      {checkoutItem && (
        <DomainCheckoutModal
          isOpen={!!checkoutItem}
          onClose={() => setCheckoutItem(null)}
          domainItem={checkoutItem}
          catalogId={effectiveCatalogId}
          onSuccess={(domain) => {
            setCheckoutItem(null);
            if (onDomainUpdated) onDomainUpdated(domain);
            onClose();
          }}
        />
      )}

      {/* Modal principal de gestión */}
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">

      <div className="bg-white dark:bg-slate-900 rounded-[28px] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar border border-slate-200 dark:border-slate-800 flex flex-col">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur z-10">
          <div className="flex items-center gap-3">
            <IconGlobe3D size={48} />
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Dominio & Marca Propia</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Personaliza tu dirección web profesional</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white transition"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Selector de Catálogo si hay más de 1 */}
        {catalogsList.length > 1 && (
          <div className="px-6 py-3 bg-indigo-50/70 dark:bg-indigo-950/30 border-b border-indigo-100 dark:border-indigo-900/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <span className="text-xs font-bold text-indigo-900 dark:text-indigo-200">
              Catálogo a configurar:
            </span>
            <select
              value={selectedCatalogId || ''}
              onChange={(e) => setSelectedCatalogId(e.target.value)}
              className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-800 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 outline-none shadow-sm"
            >
              {catalogsList.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.name || cat.title} ({cat.custom_domain || `${cat.subdomain || cat.slug}.nicaspotni.com`})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Tabs de Navegación */}
        <div className="flex border-b border-slate-100 dark:border-slate-800 px-6 bg-slate-50/50 dark:bg-slate-800/30">
          {currentCustomDomain && (
            <button
              onClick={() => setActiveTab('connected')}
              className={`py-3 px-4 text-sm font-bold flex items-center gap-2 border-b-2 transition ${activeTab === 'connected' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              <FiCheck className="text-green-500" /> Dominio Conectado
            </button>
          )}
          {/* <button
            onClick={() => setActiveTab('buy')}
            className={`py-3 px-4 text-sm font-bold flex items-center gap-2 border-b-2 transition ${activeTab === 'buy' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <FiZap className="text-amber-500" /> Comprar en NicaSpot (1 Clic)
          </button> */}
          <button
            onClick={() => setActiveTab('connect')}
            className={`py-3 px-4 text-sm font-bold flex items-center gap-2 border-b-2 transition ${activeTab === 'connect' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <FiExternalLink /> Conectar Dominio Externo
          </button>
        </div>

        {/* Contenido Principal */}
        <div className="p-6 space-y-6 flex-1">
          
          {/* TAB: DOMINIO YA CONECTADO */}
          {activeTab === 'connected' && currentCustomDomain && (
            <div className="space-y-6">
              <div className="p-5 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-2xl">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <IconShield3D size={44} />
                    <div>
                      <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Dominio Oficial Activo</span>
                      <h4 className="text-base font-bold text-slate-900 dark:text-white">{currentCustomDomain}</h4>
                    </div>
                  </div>
                  <a 
                    href={`https://${currentCustomDomain}`} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-full shadow-sm transition"
                  >
                    <span>Visitar</span>
                    <FiExternalLink size={12} />
                  </a>
                </div>
                
                <div className="mt-4 pt-4 border-t border-emerald-500/20 flex flex-wrap items-center justify-between text-xs text-slate-600 dark:text-slate-300 gap-2">
                  <div className="flex items-center gap-2">
                    <FiShield className="text-emerald-600" />
                    <span>Certificado SSL Seguro (HTTPS) Activado</span>
                  </div>
                  <span className="bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 px-2.5 py-0.5 rounded-full font-bold">
                    DNS Verificado
                  </span>
                </div>
              </div>

              {/* Advertencia de Subdominio Anulado */}
              <div className="p-4 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-2xl flex items-start gap-3">
                <FiAlertCircle className="text-blue-600 mt-0.5 shrink-0" size={18} />
                <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1">
                  <p className="font-bold text-blue-900 dark:text-blue-300">Subdominio gratuito anulado y redirigido</p>
                  <p>Cualquier cliente que intente ingresar por <code className="bg-blue-100 dark:bg-blue-900/50 px-1 py-0.5 rounded font-mono text-blue-800 dark:text-blue-200">{currentSubdomain}.nicaspotni.com</code> es redirigido automáticamente a <code className="bg-blue-100 dark:bg-blue-900/50 px-1 py-0.5 rounded font-mono text-blue-800 dark:text-blue-200">https://{currentCustomDomain}</code> para proteger tu marca y posicionamiento en Google.</p>
                </div>
              </div>

              {/* Botón Desconectar */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button
                  type="button"
                  onClick={handleDisconnect}
                  disabled={disconnecting}
                  className="flex items-center gap-2 px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold rounded-xl transition border border-red-200"
                >
                  <FiTrash2 />
                  <span>{disconnecting ? 'Desconectando...' : 'Desconectar Dominio'}</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB: COMPRAR EN NICASPOT */}
          {activeTab === 'buy' && (
            <div className="space-y-6">
              
              <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-800/80 border border-blue-100 dark:border-slate-700 rounded-2xl">
                <div className="flex items-start gap-3">
                  <IconZap3D size={38} />
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">¿Por qué comprar tu dominio en NicaSpot?</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      <strong>Cero configuraciones técnicas.</strong> Nosotros registramos el dominio y configuramos automáticamente los DNS y el certificado de seguridad SSL en cuestión de segundos.
                    </p>
                  </div>
                </div>
              </div>

              {/* Buscador */}
              <form onSubmit={handleSearchDomains} className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Escribe el nombre de tu marca (ej. calzadosnica)"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition"
                  />
                  <FiSearch className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                </div>
                <button
                  type="submit"
                  disabled={searching || !searchQuery.trim()}
                  className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition shadow-md shadow-blue-500/20 disabled:opacity-50 flex items-center gap-2"
                >
                  {searching ? (
                    <FiRefreshCw className="animate-spin" />
                  ) : (
                    <span>Buscar</span>
                  )}
                </button>
              </form>

              {/* Resultados de Búsqueda */}
              {searchResults.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Dominios Disponibles</h4>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-50/50 dark:bg-slate-800/40">
                    {searchResults.map((item) => (
                      <div key={item.domain} className="p-4 flex items-center justify-between gap-4 hover:bg-white dark:hover:bg-slate-800 transition">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${item.available ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-slate-200 text-slate-600 dark:bg-slate-700'}`}>
                            {item.tld}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-slate-900 dark:text-white">{item.domain}</span>
                              {item.popular && (
                                <span className="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">
                                  Popular
                                </span>
                              )}
                            </div>
                            {item.available ? (
                              <span className="text-[11px] text-slate-400">
                                Renueva a <strong className="text-slate-600 dark:text-slate-300">${item.renew_price} USD/año</strong>
                              </span>
                            ) : (
                              <span className="text-[11px] text-slate-400">Ya registrado</span>
                            )}
                          </div>
                        </div>

                        {item.available ? (
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <span className="text-base font-extrabold text-blue-600">${item.price}</span>
                              <span className="text-[10px] text-slate-500 block">USD / 1er año</span>
                              <span className="text-[10px] text-slate-400 block">Renov. ${item.renew_price}/año</span>
                            </div>
                            <button
                              onClick={() => handlePurchaseDomain(item)}
                              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition hover:scale-105"
                            >
                              Obtener
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs font-semibold text-slate-400 px-3 py-1 bg-slate-100 dark:bg-slate-700 rounded-lg">
                            No disponible
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: CONECTAR EXTERNO (GoDaddy, Namecheap, Hostinger, Dynadot...) */}
          {activeTab === 'connect' && (
            <div className="space-y-6">
              
              <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                <p>Si ya compraste tu dominio en <strong>GoDaddy, Namecheap, Hostinger, Dynadot o Cloudflare</strong>, solo agrega estos 2 registros DNS en el panel de tu proveedor:</p>
              </div>

              {/* Tabla de Registros DNS requeridos */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden text-xs">
                <div className="grid grid-cols-12 bg-slate-100 dark:bg-slate-800/80 p-3 font-bold text-slate-700 dark:text-slate-300">
                  <span className="col-span-2">Tipo</span>
                  <span className="col-span-3">Nombre / Host</span>
                  <span className="col-span-5">Valor / Apunta a</span>
                  <span className="col-span-2 text-right">Copiar</span>
                </div>
                
                {/* Registro A */}
                <div className="grid grid-cols-12 p-3 items-center border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
                  <span className="col-span-2 font-mono font-bold text-blue-600">A</span>
                  <span className="col-span-3 font-mono text-slate-700 dark:text-slate-300">@</span>
                  <span className="col-span-5 font-mono text-slate-900 dark:text-white font-bold">{expectedServerIp}</span>
                  <div className="col-span-2 text-right">
                    <button
                      type="button"
                      onClick={() => copyToClipboard(expectedServerIp, 'A')}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 rounded-md transition text-slate-700 dark:text-slate-300 flex items-center gap-1 ml-auto"
                    >
                      {copiedField === 'A' ? <FiCheck className="text-green-600" /> : <FiCopy />}
                      <span className="text-[11px]">{copiedField === 'A' ? '¡Listo!' : 'Copiar'}</span>
                    </button>
                  </div>
                </div>

                {/* Registro CNAME */}
                <div className="grid grid-cols-12 p-3 items-center border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                  <span className="col-span-2 font-mono font-bold text-indigo-600">CNAME</span>
                  <span className="col-span-3 font-mono text-slate-700 dark:text-slate-300">www</span>
                  <span className="col-span-5 font-mono text-slate-900 dark:text-white font-bold">{expectedCname}</span>
                  <div className="col-span-2 text-right">
                    <button
                      type="button"
                      onClick={() => copyToClipboard(expectedCname, 'CNAME')}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 rounded-md transition text-slate-700 dark:text-slate-300 flex items-center gap-1 ml-auto"
                    >
                      {copiedField === 'CNAME' ? <FiCheck className="text-green-600" /> : <FiCopy />}
                      <span className="text-[11px]">{copiedField === 'CNAME' ? '¡Listo!' : 'Copiar'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Formulario de conexión */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Ingresa tu Dominio
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={externalDomain}
                    onChange={(e) => setExternalDomain(e.target.value)}
                    placeholder="ej. www.mitiendaprofesional.com"
                    className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyDns}
                    disabled={verifyingDns || !externalDomain.trim()}
                    className="px-4 py-3 bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {verifyingDns ? <FiRefreshCw className="animate-spin" /> : <FiRefreshCw />}
                    <span>{verifyingDns ? 'Comprobando...' : 'Verificar DNS'}</span>
                  </button>
                </div>
              </div>

              {/* Resultado de la Verificación DNS */}
              {dnsCheckResult && (
                <div className={`p-4 rounded-2xl border text-xs space-y-2 ${dnsCheckResult.verified ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200' : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'}`}>
                  <div className="flex items-center gap-2 font-bold text-sm">
                    {dnsCheckResult.verified ? (
                      <>
                        <FiCheck className="text-emerald-600" />
                        <span>¡Conexión DNS Exitosa!</span>
                      </>
                    ) : (
                      <>
                        <FiAlertCircle className="text-amber-600" />
                        <span>DNS en proceso de propagación</span>
                      </>
                    )}
                  </div>
                  <p>{dnsCheckResult.message}</p>
                  {dnsCheckResult.details?.detected_ips?.length > 0 && (
                    <p className="font-mono text-[11px] opacity-80">
                      IPs detectadas actualmente: {dnsCheckResult.details.detected_ips.join(', ')} (Esperada: {expectedServerIp})
                    </p>
                  )}
                </div>
              )}

              {/* Banner Informativo de Anulación de Subdominio */}
              <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2">
                <FiAlertCircle className="shrink-0 mt-0.5 text-slate-500" />
                <span>
                  <strong>Nota:</strong> Al conectar este dominio, tu subdominio gratuito <code className="bg-slate-200 dark:bg-slate-700 px-1 rounded">{currentSubdomain}.nicaspotni.com</code> quedará anulado y redirigirá de forma automática y permanente a tu dominio.
                </span>
              </div>

              {/* Botón Final Conectar */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConnectExternal}
                  disabled={connecting || !externalDomain.trim()}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-500/20 transition hover:scale-105 disabled:opacity-50 flex items-center gap-2"
                >
                  {connecting ? 'Conectando...' : 'Conectar y Activar Dominio'}
                </button>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
    </>
  );
};

export default DomainManagerModal;
