import React, { useState, useEffect } from 'react';
import { FiGlobe, FiX, FiInfo } from 'react-icons/fi';
import Swal from 'sweetalert2';

export const PublishModal = ({ isOpen, onClose, onPublish, initialSlug, initialSubdomain, initialCustomDomain, saving }) => {
  const [subdomain, setSubdomain] = useState(initialSubdomain || initialSlug || '');
  const [customDomain, setCustomDomain] = useState(initialCustomDomain || '');

  useEffect(() => {
    if (isOpen) {
      setSubdomain(initialSubdomain || initialSlug || '');
      setCustomDomain(initialCustomDomain || '');
    }
  }, [isOpen, initialSlug, initialSubdomain, initialCustomDomain]);

  if (!isOpen) return null;

  const handlePublish = () => {
    onPublish({
      subdomain: subdomain.trim(),
      custom_domain: customDomain.trim()
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg overflow-hidden animate-fade-in-up">
        <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-gray-50">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <FiGlobe className="text-primary" /> 
            Configurar Dominio y Publicar
          </h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <FiX size={20} />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subdominio NicaSpot
            </label>
            <div className="flex items-center">
              <input 
                type="text"
                value={subdomain}
                onChange={(e) => setSubdomain(e.target.value)}
                placeholder="mi-tienda"
                className="flex-1 border border-gray-300 rounded-l-md px-3 py-2 focus:ring-primary focus:border-primary"
              />
              <span className="bg-gray-100 border border-l-0 border-gray-300 rounded-r-md px-3 py-2 text-gray-500 text-sm">
                .nicaspotni.com
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">Este será tu enlace gratuito principal.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dominio Personalizado (Opcional)
            </label>
            <input 
              type="text"
              value={customDomain}
              onChange={(e) => setCustomDomain(e.target.value)}
              placeholder="www.mitienda.com"
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-primary focus:border-primary"
            />
            <div className="mt-2 flex items-start gap-2 text-xs text-gray-500 bg-primary/10 p-3 rounded-md">
              <FiInfo className="text-primary shrink-0 mt-0.5" />
              <p>Para usar un dominio personalizado, debes configurar un registro <strong>CNAME</strong> en tu proveedor de dominio que apunte a <strong>nicaspotni.com</strong>.</p>
            </div>
          </div>
        </div>
        
        <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-2">
          <button 
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition"
          >
            Cancelar
          </button>
          <button 
            onClick={handlePublish}
            disabled={saving || !subdomain.trim()}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 transition disabled:opacity-50"
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <FiGlobe />
            )}
            Confirmar y Publicar
          </button>
        </div>
      </div>
    </div>
  );
};
