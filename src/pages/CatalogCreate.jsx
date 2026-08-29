import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api';
import Swal from 'sweetalert2';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import { uploadImageToFirebase } from '../utils/uploadImage';

const CatalogCreate = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subdomain, setSubdomain] = useState('');
  const [phone, setPhone] = useState('');
  const [logo, setLogo] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [coverImage, setCoverImage] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isManualSubdomain, setIsManualSubdomain] = useState(false);
  const [subdomainStatus, setSubdomainStatus] = useState(null); // null, 'loading', 'available', 'unavailable'
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    if (!subdomain.trim()) {
      setSubdomainStatus(null);
      setSuggestions([]);
      return;
    }

    const checkAvailability = async () => {
      setSubdomainStatus('loading');
      try {
        const resp = await apiFetch(`catalogs/check-subdomain?subdomain=${encodeURIComponent(subdomain)}`);
        if (resp.success) {
          if (resp.available) {
            setSubdomainStatus('available');
            setSuggestions([]);
          } else {
            setSubdomainStatus('unavailable');
            setSuggestions(resp.suggestions || []);
          }
        } else {
          setSubdomainStatus(null);
        }
      } catch (error) {
        setSubdomainStatus(null);
      }
    };

    const delayDebounceFn = setTimeout(() => {
      checkAvailability();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [subdomain]);

  const handleTitleChange = (e) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    
    if (!isManualSubdomain) {
      const generatedSubdomain = newTitle.toLowerCase().replace(/[^a-z0-9-]/g, '');
      setSubdomain(generatedSubdomain);
    }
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      Swal.fire("Atención", "El nombre del catálogo es obligatorio", "warning");
      return;
    }
    if (!subdomain.trim()) {
      Swal.fire("Atención", "El subdominio es obligatorio", "warning");
      return;
    }
    if (subdomainStatus === 'unavailable') {
      Swal.fire("Atención", "El subdominio elegido ya está en uso. Por favor, elige otro.", "warning");
      return;
    }
    const subRegex = /^[a-z0-9-]+$/;
    if (!subRegex.test(subdomain)) {
      Swal.fire("Error", "El subdominio solo puede contener letras minúsculas, números y guiones", "error");
      return;
    }

    if (!description.trim()) {
      Swal.fire("Atención", "La descripción es obligatoria", "warning");
      return;
    }
    if (!logo) {
      Swal.fire("Atención", "El logo es obligatorio", "warning");
      return;
    }
    if (!coverImage) {
      Swal.fire("Atención", "La portada es obligatoria", "warning");
      return;
    }

    setIsSubmitting(true);
    try {
      let logo_url = null;
      let cover_image_url = null;

      if (logo) logo_url = await uploadImage(logo, 'logo');
      if (coverImage) cover_image_url = await uploadImage(coverImage, 'cover');

      const resp = await apiFetch('catalogs/init', { 
        method: 'POST',
        body: JSON.stringify({ name: title, description, phone, subdomain, logo_url, cover_image_url })
      });

      if (resp.success && resp.data?.uuid) {
        navigate(`/catalogs/edit/${resp.data.uuid}`, { replace: true });
      } else {
        throw new Error(resp.message || "No se recibió UUID");
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Error", error.message || "No se pudo crear el catálogo", "error");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Crear Nuevo Catálogo</h2>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Catálogo *</label>
            <input 
              type="text" 
              required
              value={title}
              onChange={handleTitleChange}
              placeholder="Ej. Tienda de Ropa Mía"
              className="w-full border border-gray-300 rounded p-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors" 
            />
            <p className="text-xs text-gray-500 mt-1">Este será el título de tu página web.</p>
          </div>

          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Descripción *</label>
             <textarea 
               required
               value={description}
               onChange={e => setDescription(e.target.value)}
               placeholder="Ej. Tienda especializada en ropa de verano."
               className="w-full border border-gray-300 rounded p-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors h-24 resize-none"
             />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Logo *</label>
               <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:bg-gray-50 transition-colors cursor-pointer relative overflow-hidden group">
                  <input required type="file" accept="image/*" onChange={(e) => handleImageChange(e, setLogo, setLogoPreview)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                  {logoPreview ? (
                    <div className="flex justify-center items-center h-24">
                      <img src={logoPreview} className="h-full object-contain rounded-lg" alt="Logo preview" />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-24 text-gray-400 group-hover:text-blue-500 transition-colors">
                       <span className="material-symbols-outlined text-3xl mb-2">image</span>
                       <span className="text-sm">Subir Logo</span>
                    </div>
                  )}
               </div>
             </div>
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Portada *</label>
               <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:bg-gray-50 transition-colors cursor-pointer relative overflow-hidden group">
                  <input required type="file" accept="image/*" onChange={(e) => handleImageChange(e, setCoverImage, setCoverPreview)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                  {coverPreview ? (
                    <div className="flex justify-center items-center h-24">
                      <img src={coverPreview} className="w-full h-full object-cover rounded-lg" alt="Cover preview" />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-24 text-gray-400 group-hover:text-blue-500 transition-colors">
                       <span className="material-symbols-outlined text-3xl mb-2">wallpaper</span>
                       <span className="text-sm">Subir Portada</span>
                    </div>
                  )}
               </div>
             </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subdominio Único *</label>
            <div className="flex rounded-md shadow-sm relative">
              <input 
                type="text"
                required
                value={subdomain}
                onChange={(e) => {
                  setIsManualSubdomain(true);
                  setSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
                }}
                placeholder="mitienda"
                className={`flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-l-md border ${subdomainStatus === 'available' ? 'border-green-500 focus:ring-green-500 focus:border-green-500' : subdomainStatus === 'unavailable' ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'} sm:text-sm outline-none`}
              />
              <span className={`inline-flex items-center px-3 rounded-r-md border border-l-0 ${subdomainStatus === 'available' ? 'border-green-500 bg-green-50 text-green-700' : subdomainStatus === 'unavailable' ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-300 bg-gray-50 text-gray-500'} sm:text-sm`}>
                .nicaspotni.com
              </span>
              
              {subdomainStatus === 'loading' && (
                <div className="absolute right-36 top-2.5">
                  <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
            </div>
            
            {subdomainStatus === 'available' && (
              <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">check_circle</span>
                ¡Subdominio disponible!
              </p>
            )}
            
            {subdomainStatus === 'unavailable' && (
              <div className="mt-2">
                <p className="text-xs text-red-600 mb-2 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">error</span>
                  Este subdominio ya está en uso. ¿Qué tal uno de estos?
                </p>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((sug, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setIsManualSubdomain(true);
                        setSubdomain(sug);
                      }}
                      className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 py-1 px-2 rounded-md transition-colors border border-gray-200"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {!subdomainStatus && <p className="text-xs text-gray-500 mt-1">El enlace donde tus clientes verán el catálogo.</p>}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono para Pedidos (WhatsApp)</label>
            <PhoneInput
              international
              defaultCountry="NI"
              value={phone}
              onChange={setPhone}
              className="w-full border border-gray-300 rounded p-2 focus-within:ring-1 focus-within:ring-blue-500 focus-within:border-blue-500 outline-none transition-colors bg-white"
            />
            <p className="text-xs text-gray-500 mt-1">A este número llegarán los pedidos de tus clientes.</p>
          </div>

          <div className="pt-4 flex gap-3">
            <button 
              type="button" 
              onClick={() => navigate('/catalogs')}
              className="flex-1 py-2 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-colors"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="flex-1 py-2 px-4 bg-primary hover:bg-primary/90 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Creando...' : 'Crear Catálogo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CatalogCreate;
