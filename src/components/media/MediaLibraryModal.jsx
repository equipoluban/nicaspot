import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { apiFetch } from '../../services/api';
import Swal from 'sweetalert2';
import { 
    FiX, FiUploadCloud, FiTrash2, FiCheck, FiImage, 
    FiSearch, FiFilter, FiFolder, FiCheckCircle, FiPlus, FiGrid
} from 'react-icons/fi';
import { storage } from '../../services/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import imageCompression from 'browser-image-compression';

export const MediaLibraryModal = ({ isOpen, onClose, onSelect, initialCategory = 'all' }) => {
  const [activeTab, setActiveTab] = useState('library'); // 'library' | 'upload'
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setCategoryFilter('all');
      fetchMedia();
      setSelectedFile(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      fetchMedia();
    }
  }, [categoryFilter]);

  const fetchMedia = async () => {
    setLoading(true);
    try {
      let url = `media?limit=100`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (categoryFilter && categoryFilter !== 'all') url += `&category=${encodeURIComponent(categoryFilter)}`;
      
      const resp = await apiFetch(url);
      if (resp && resp.success) {
        setMedia(resp.data || []);
      }
    } catch (error) {
      console.error("Error cargando galería de medios:", error);
    } finally {
      setLoading(false);
    }
  };

  // Upload handler con compresión HD WebP y subida a Firebase Storage + registro en BD
  const processAndUploadFiles = async (files) => {
    if (!files || files.length === 0) return;

    setUploading(true);
    const loadingAlert = Swal.fire({
      title: 'Subiendo a tu galería...',
      html: 'Optimizando imagen a WebP de alta definición y guardando en la nube...',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading()
    });

    try {
      const compressionOptions = {
        maxSizeMB: 0.4,
        maxWidthOrHeight: 1600,
        useWebWorker: true,
        fileType: 'image/webp',
        initialQuality: 0.88,
        alwaysKeepResolution: false,
        preserveExif: false
      };

      for (let i = 0; i < files.length; i++) {
        const rawFile = files[i];
        if (!rawFile.type.match('image.*')) continue;

        let finalFile = rawFile;
        try {
          const comp = await imageCompression(rawFile, compressionOptions);
          const cleanBase = rawFile.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_");
          finalFile = new File([comp], `${cleanBase}.webp`, { type: 'image/webp' });
        } catch (e) {
          console.warn("Fallo compresión, usando archivo original:", e);
        }

        // Subir a Firebase Storage
        const cleanName = finalFile.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const storagePath = `media_gallery/${Date.now()}_${i}_${cleanName}`;
        const imageRef = ref(storage, storagePath);
        await uploadBytes(imageRef, finalFile, { contentType: 'image/webp' });
        const downloadUrl = await getDownloadURL(imageRef);

        // Registrar en Base de Datos MySQL
        const registerResp = await apiFetch('media/register', {
          method: 'POST',
          body: JSON.stringify({
            file_path: downloadUrl,
            thumbnail_path: downloadUrl,
            medium_path: downloadUrl,
            original_name: rawFile.name,
            file_size: finalFile.size,
            mime_type: 'image/webp',
            category: initialCategory !== 'all' ? initialCategory : 'general'
          })
        });

        if (registerResp && registerResp.success && registerResp.data) {
          setSelectedFile(registerResp.data);
        }
      }

      await loadingAlert.close();
      Swal.fire({
        icon: 'success',
        title: '¡Subido con éxito!',
        text: 'Las imágenes se han guardado en tu galería de medios.',
        timer: 1500,
        showConfirmButton: false
      });

      // Cambiar a la pestaña de biblioteca y refrescar
      setActiveTab('library');
      fetchMedia();

    } catch (error) {
      console.error("Error subiendo archivos a la galería:", error);
      if (loadingAlert) await loadingAlert.close();
      Swal.fire('Error', 'No se pudieron subir las imágenes a la galería.', 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    processAndUploadFiles(files);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processAndUploadFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDelete = async (id, e) => {
    if (e) e.stopPropagation();
    const result = await Swal.fire({
      title: '¿Eliminar imagen?',
      text: 'Esta acción eliminará la imagen de tu galería de medios.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        const resp = await apiFetch(`media/${id}`, { method: 'DELETE' });
        if (resp.success) {
          if (selectedFile && selectedFile.id === id) setSelectedFile(null);
          setMedia(media.filter(m => m.id !== id));
          Swal.fire('¡Eliminada!', 'La imagen fue removida de la galería.', 'success');
        } else {
          throw new Error(resp.message);
        }
      } catch (error) {
        console.error("Error eliminando imagen:", error);
        Swal.fire('Error', 'No se pudo eliminar la imagen.', 'error');
      }
    }
  };

  const handleConfirmSelect = () => {
    if (selectedFile && onSelect) {
      const url = selectedFile.file_path || selectedFile.medium_path || selectedFile.thumbnail_path;
      onSelect(url, selectedFile);
      onClose();
    }
  };

  const handleDoubleClick = (file) => {
    setSelectedFile(file);
    if (onSelect) {
      const url = file.file_path || file.medium_path || file.thumbnail_path;
      onSelect(url, file);
      onClose();
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[999999] flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 md:p-6 animate-fadeIn">
      <div className="bg-white w-full max-w-5xl h-[88vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
              <FiImage size={22} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Galería de Medios
              </h2>
              <p className="text-xs text-gray-500">
                Selecciona una imagen existente o sube nuevas fotos para tu catálogo y elementos
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Tab Navigation (WordPress style) */}
        <div className="flex items-center justify-between px-6 border-b border-gray-200 bg-gray-50/70">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab('library')}
              className={`py-3 text-sm font-semibold border-b-2 flex items-center gap-2 transition ${
                activeTab === 'library'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <FiGrid size={16} /> Biblioteca de Medios ({media.length})
            </button>
            <button
              onClick={() => setActiveTab('upload')}
              className={`py-3 text-sm font-semibold border-b-2 flex items-center gap-2 transition ${
                activeTab === 'upload'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <FiUploadCloud size={16} /> Subir Archivos
            </button>
          </div>

          {/* Search & Filter bar (shown in library tab) */}
          {activeTab === 'library' && (
            <div className="flex items-center gap-3 py-2">
              <div className="relative w-48 sm:w-64">
                <FiSearch className="absolute left-3 top-2.5 text-gray-400 text-xs" />
                <input 
                  type="text" 
                  placeholder="Buscar en la galería..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchMedia()}
                  className="pl-8 pr-3 py-1.5 w-full border border-gray-200 rounded-lg text-xs outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                />
              </div>
            </div>
          )}
        </div>

        {/* Modal Main Body */}
        <div className="flex flex-1 overflow-hidden bg-gray-50/50">
          
          {/* TAB 1: UPLOAD ZONE */}
          {activeTab === 'upload' && (
            <div 
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              className="flex-1 flex flex-col items-center justify-center p-8 bg-white m-4 rounded-2xl border-2 border-dashed border-blue-300 hover:border-blue-500 transition-all text-center cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                multiple
                className="hidden" 
                accept="image/*" 
              />
              <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform">
                <FiUploadCloud size={36} />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-1">
                Arrastra y suelta tus archivos aquí
              </h3>
              <p className="text-sm text-gray-500 mb-4 max-w-sm">
                O haz clic para seleccionar archivos desde tu computadora. Compresión WebP HD automática.
              </p>
              <button 
                type="button"
                disabled={uploading}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm transition"
              >
                {uploading ? 'Subiendo archivos...' : 'Seleccionar Archivos'}
              </button>
              <p className="text-[11px] text-gray-400 mt-4">
                Soporta JPG, PNG, WebP, GIF, SVG • Tamaño máximo recomendado: 10MB
              </p>
            </div>
          )}

          {/* TAB 2: MEDIA LIBRARY GRID */}
          {activeTab === 'library' && (
            <>
              {/* Media Grid */}
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar">
                  {loading ? (
                    <div className="flex flex-col justify-center items-center h-full text-gray-400">
                      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-3"></div>
                      <p className="text-xs font-medium">Cargando biblioteca...</p>
                    </div>
                  ) : media.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400 py-12">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3 text-gray-400">
                        <FiImage size={28} />
                      </div>
                      <p className="text-base font-bold text-gray-700 mb-1">No hay imágenes en la galería</p>
                      <p className="text-xs text-gray-500 mb-4">Sube tu primer logo o foto para empezar a reutilizarlos.</p>
                      <button 
                        onClick={() => setActiveTab('upload')}
                        className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition"
                      >
                        + Subir Imágenes Ahora
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                      {media.map((file) => {
                        const isSelected = selectedFile?.id === file.id;
                        return (
                          <div 
                            key={file.id} 
                            onClick={() => setSelectedFile(file)}
                            onDoubleClick={() => handleDoubleClick(file)}
                            className={`group relative aspect-square rounded-xl overflow-hidden cursor-pointer bg-white transition-all shadow-xs ${
                              isSelected 
                                ? 'ring-3 ring-blue-600 ring-offset-2 shadow-md' 
                                : 'border border-gray-200 hover:border-blue-400 hover:shadow-md'
                            }`}
                          >
                            <img 
                              src={file.thumbnail_path || file.file_path} 
                              alt={file.original_name} 
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              loading="lazy"
                            />
                            
                            {/* Selected Checkmark Badge */}
                            {isSelected && (
                              <div className="absolute top-2 right-2 bg-blue-600 text-white p-1 rounded-full shadow-md animate-scaleIn">
                                <FiCheck size={14} />
                              </div>
                            )}

                            {/* Delete Button on Hover */}
                            <button
                              onClick={(e) => handleDelete(file.id, e)}
                              className="absolute top-2 left-2 bg-white/90 hover:bg-red-500 text-red-500 hover:text-white p-1.5 rounded-lg shadow-sm opacity-0 group-hover:opacity-100 transition-all z-10"
                              title="Eliminar imagen"
                            >
                              <FiTrash2 size={14} />
                            </button>

                            {/* Label overlay on hover */}
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                              <p className="text-[10px] font-medium truncate">{file.original_name}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Sidebar Details Panel (WordPress Style) */}
              {selectedFile && (
                <div className="w-72 md:w-80 border-l border-gray-200 bg-white flex flex-col overflow-hidden animate-slideIn">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h3 className="font-bold text-gray-800 text-xs uppercase tracking-wider">Detalles de la Imagen</h3>
                    <button 
                      onClick={(e) => handleDelete(selectedFile.id, e)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-lg transition"
                      title="Eliminar permanentemente de la galería"
                    >
                      <FiTrash2 size={16} />
                    </button>
                  </div>

                  <div className="p-4 overflow-y-auto flex-1 space-y-4 text-xs">
                    <div className="aspect-video w-full rounded-xl overflow-hidden border border-gray-200 bg-gray-100 shadow-inner flex items-center justify-center">
                      <img 
                        src={selectedFile.file_path} 
                        alt={selectedFile.original_name} 
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    
                    <div className="space-y-2 text-gray-600">
                      <div>
                        <span className="font-semibold text-gray-800 block mb-0.5">Archivo:</span>
                        <p className="break-all font-mono text-[11px] bg-gray-50 p-1.5 rounded border border-gray-100">{selectedFile.original_name}</p>
                      </div>
                      <div className="flex justify-between border-b border-gray-100 pb-1.5">
                        <span className="font-semibold text-gray-700">Formato:</span>
                        <span className="font-mono text-gray-500">{selectedFile.mime_type || 'image/webp'}</span>
                      </div>
                      <div className="flex justify-between border-b border-gray-100 pb-1.5">
                        <span className="font-semibold text-gray-700">Tamaño:</span>
                        <span>{selectedFile.file_size ? `${(selectedFile.file_size / 1024).toFixed(1)} KB` : 'Optimizado'}</span>
                      </div>
                      <div className="flex justify-between border-b border-gray-100 pb-1.5">
                        <span className="font-semibold text-gray-700">Fecha:</span>
                        <span>{selectedFile.uploaded_at ? new Date(selectedFile.uploaded_at).toLocaleDateString() : 'Reciente'}</span>
                      </div>
                    </div>

                    <div className="pt-2">
                      <label className="block font-semibold text-gray-700 mb-1">URL Directa:</label>
                      <input 
                        readOnly
                        type="text"
                        value={selectedFile.file_path}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 font-mono text-[10px] text-gray-600 select-all outline-none"
                      />
                    </div>
                  </div>

                  {/* Sidebar Bottom Action */}
                  <div className="p-4 border-t border-gray-200 bg-gray-50">
                    <button 
                      onClick={handleConfirmSelect}
                      className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md transition flex items-center justify-center gap-2"
                    >
                      <FiCheckCircle size={15} /> Insertar / Seleccionar
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

        </div>

        {/* Modal Bottom Footer */}
        <div className="px-6 py-3 border-t border-gray-200 bg-white flex justify-between items-center">
          <span className="text-xs text-gray-400">
            {selectedFile ? `Seleccionado: ${selectedFile.original_name}` : 'Haz doble clic en una imagen para insertarla rápidamente.'}
          </span>
          <div className="flex gap-2">
            <button 
              type="button" 
              onClick={onClose} 
              className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-50 transition"
            >
              Cancelar
            </button>
            {selectedFile && (
              <button 
                type="button" 
                onClick={handleConfirmSelect} 
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
              >
                <FiCheck /> Usar Imagen
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
