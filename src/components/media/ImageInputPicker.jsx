import React, { useState, useRef } from 'react';
import { FiImage, FiUploadCloud, FiTrash2, FiLink, FiEdit2, FiCheck } from 'react-icons/fi';
import { MediaLibraryModal } from './MediaLibraryModal';
import { storage } from '../../services/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import imageCompression from 'browser-image-compression';
import { apiFetch } from '../../services/api';
import Swal from 'sweetalert2';

export const ImageInputPicker = ({
  label = 'Imagen',
  value = '',
  onChange,
  helperText,
  category = 'general',
  compact = false,
  placeholder = 'https://...'
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Direct upload handler: compresses to WebP, uploads to Firebase Storage, registers in MySQL media library, updates value
  const handleDirectUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const loadingAlert = Swal.fire({
      title: 'Subiendo imagen...',
      html: 'Optimizando a formato WebP y guardando en tu galería...',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading()
    });

    try {
      const compressionOptions = {
        maxSizeMB: 0.4,
        maxWidthOrHeight: 1600,
        useWebWorker: true,
        fileType: 'image/webp',
        initialQuality: 0.88
      };

      let finalFile = file;
      try {
        const comp = await imageCompression(file, compressionOptions);
        const cleanBase = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_");
        finalFile = new File([comp], `${cleanBase}.webp`, { type: 'image/webp' });
      } catch (err) {
        console.warn("Fallo compresión:", err);
      }

      const cleanName = finalFile.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const storagePath = `media_gallery/${Date.now()}_${cleanName}`;
      const imageRef = ref(storage, storagePath);
      await uploadBytes(imageRef, finalFile, { contentType: 'image/webp' });
      const downloadUrl = await getDownloadURL(imageRef);

      // Registrar en MySQL
      await apiFetch('media/register', {
        method: 'POST',
        body: JSON.stringify({
          file_path: downloadUrl,
          thumbnail_path: downloadUrl,
          medium_path: downloadUrl,
          original_name: file.name,
          file_size: finalFile.size,
          mime_type: 'image/webp',
          category: category
        })
      });

      // Actualizar valor
      if (onChange) onChange(downloadUrl);

      await loadingAlert.close();
      Swal.fire({
        icon: 'success',
        title: '¡Imagen cargada!',
        text: 'Se guardó en tu galería y se aplicó correctamente.',
        timer: 1500,
        showConfirmButton: false
      });
    } catch (error) {
      console.error("Error subiendo imagen:", error);
      if (loadingAlert) await loadingAlert.close();
      Swal.fire('Error', 'No se pudo subir la imagen.', 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSelectFromLibrary = (url) => {
    if (onChange) onChange(url);
    setIsModalOpen(false);
  };

  const handleClear = () => {
    if (onChange) onChange('');
  };

  return (
    <div className="w-full space-y-2">
      {/* Label */}
      {label && (
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold text-gray-800">{label}</label>
          {value && (
            <button
              type="button"
              onClick={handleClear}
              className="text-[10px] text-red-500 hover:text-red-700 flex items-center gap-1 transition"
              title="Quitar imagen"
            >
              <FiTrash2 size={11} /> Quitar
            </button>
          )}
        </div>
      )}

      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleDirectUpload}
        accept="image/*"
        className="hidden"
      />

      {/* Preview Card if Image is Selected */}
      {value ? (
        <div className="relative border border-blue-200 bg-blue-50/40 rounded-xl p-2.5 flex items-center gap-3 group transition hover:border-blue-300">
          <div className="w-14 h-14 rounded-lg overflow-hidden bg-white border border-gray-200 flex-shrink-0 flex items-center justify-center p-0.5 shadow-xs">
            <img
              src={value}
              alt="Preview"
              className="w-full h-full object-contain"
              onError={(e) => {
                e.target.src = 'https://placehold.co/100x100?text=Error';
              }}
            />
          </div>

          <div className="flex-1 min-w-0">
            <span className="text-[11px] font-semibold text-gray-800 block truncate">
              {category === 'logo' ? 'Logo Establecido' : 'Imagen Seleccionada'}
            </span>
            <p className="text-[10px] text-gray-400 truncate">{value}</p>

            <div className="flex items-center gap-2 mt-1.5">
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition"
              >
                <FiImage size={12} /> Galería
              </button>
              <span className="text-gray-300 text-xs">•</span>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="text-[11px] font-bold text-gray-700 hover:text-blue-600 flex items-center gap-1 transition"
              >
                <FiUploadCloud size={12} /> {uploading ? 'Subiendo...' : 'Sustituir'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Empty State: Action Buttons */
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="py-2.5 px-3 bg-blue-50 border border-blue-200 hover:bg-blue-100 hover:border-blue-300 text-blue-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-xs"
            >
              <FiImage size={14} /> Galería
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="py-2.5 px-3 bg-gray-50 border border-gray-200 hover:bg-gray-100 text-gray-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow-xs"
            >
              <FiUploadCloud size={14} /> {uploading ? 'Subiendo...' : 'Subir'}
            </button>
          </div>

          {/* Toggle manual URL input */}
          <div className="pt-1">
            {!showUrlInput ? (
              <button
                type="button"
                onClick={() => setShowUrlInput(true)}
                className="text-[10px] text-gray-400 hover:text-gray-600 flex items-center gap-1 transition"
              >
                <FiLink size={10} /> O pegar enlace URL directo
              </button>
            ) : (
              <div className="relative animate-fadeIn">
                <input
                  type="text"
                  value={value || ''}
                  onChange={(e) => onChange && onChange(e.target.value)}
                  placeholder={placeholder}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2 pr-6 outline-none focus:border-blue-500 bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowUrlInput(false)}
                  className="absolute right-2 top-2.5 text-gray-400 hover:text-gray-600 text-xs"
                  title="Cerrar"
                >
                  ×
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Helper Text */}
      {helperText && (
        <p className="text-[10px] text-gray-500 leading-tight">{helperText}</p>
      )}

      {/* Media Library Modal */}
      <MediaLibraryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelect={handleSelectFromLibrary}
        initialCategory={category}
      />
    </div>
  );
};
