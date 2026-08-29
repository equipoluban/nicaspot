import React, { useState, useEffect } from "react";
import { db, storage } from "../../services/firebase";
import {
  doc,
  getDoc,
  collection,
  addDoc,
  updateDoc,
  getDocs,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import Swal from "sweetalert2";
import imageCompression from "browser-image-compression";
import { FiUpload, FiImage, FiTag, FiDollarSign, FiCheck, FiInfo, FiX } from "react-icons/fi";
import { apiFetch } from "../../services/api";

function ProductFormModal({ isOpen, onClose, onSuccess, catalogId, productId }) {
  const isEditMode = !!productId;
  const [productName, setProductName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [isPriceEnabled, setIsPriceEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [productToEdit, setProductToEdit] = useState(null);
  const [catalogInfo, setCatalogInfo] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Cargar información del catálogo para determinar nombre de carpeta
  useEffect(() => {
    const fetchCatalogInfo = async () => {
      if (!catalogId) return;
      try {
        const catalogDoc = await getDoc(doc(db, "Catalogs", catalogId));
        if (catalogDoc.exists()) {
          setCatalogInfo(catalogDoc.data());
        } else {
          const resp = await apiFetch(`catalogs/${catalogId}`);
          if (resp && resp.data) {
            setCatalogInfo(resp.data);
          }
        }
      } catch (error) {
        console.error("Error cargando datos del catálogo:", error);
      }
    };
    fetchCatalogInfo();
  }, [catalogId]);

  useEffect(() => {
    if (isEditMode && productId) {
      const fetchProduct = async () => {
        try {
          const resp = await apiFetch(`products/${productId}`);
          if (resp.success && resp.data) {
            const productData = resp.data;
            setProductToEdit(productData);
            setProductName(productData.name);
            setDescription(productData.description || "");
            setPrice(productData.price || "");
            setStock(productData.stock || "");
            
            const existingImages = productData.image_url ? [productData.image_url] : [];
            setImages(existingImages);
            setImagePreviews(existingImages);
            
            // Note: category_id might be a single value now instead of an array
            setSelectedCategories(productData.category_id ? [productData.category_id] : []);
            setIsPriceEnabled(true);
          } else {
            Swal.fire("Error", "El producto no existe.", "error");
            onClose();
          }
        } catch (error) {
          console.error("Error fetching product:", error);
          Swal.fire("Error", "Hubo un problema al cargar el producto.", "error");
          onClose();
        } finally {
          setLoading(false);
        }
      };

      fetchProduct();
    } else {
      // Reset form if not editing
      setProductToEdit(null);
      setProductName("");
      setDescription("");
      setPrice("");
      setStock("");
      setImages([]);
      setImagePreviews([]);
      setSelectedCategories([]);
      setIsPriceEnabled(true);
      setLoading(false);
    }
  }, [isEditMode, productId, catalogId, isOpen]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const resp = await apiFetch(`categories?catalog_id=${catalogId}`);
        if (resp.success) {
          setCategories(resp.data);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchCategories();
  }, [catalogId]);

  // Obtener nombre de carpeta sanitizado para el catálogo
  const getCatalogFolderName = () => {
    const rawName = catalogInfo?.title || catalogInfo?.name || catalogInfo?.slug || catalogId || "general";
    return rawName
      .toString()
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // quitar acentos
      .replace(/[^a-z0-9-_]/g, "_");   // caracteres válidos para carpeta
  };

  const handleImageChange = async (e) => {
    const files = Array.from(e.target.files);
    
    if (!files || files.length === 0) return;
  
    const MAX_IMAGES = 3;
    const currentImageCount = images.length;
    const newImagesCount = files.length;
    const totalAfterUpload = currentImageCount + newImagesCount;
  
    if (totalAfterUpload > MAX_IMAGES) {
      const availableSlots = Math.max(0, MAX_IMAGES - currentImageCount);
      Swal.fire({
        icon: 'warning',
        title: 'Límite de imágenes (Máximo 3)',
        html: `Cada producto puede tener un <b>máximo de 3 imágenes</b>.<br><br>
               Actualmente tienes <b>${currentImageCount}</b> imagen(es).<br>
               Puedes agregar hasta <b>${availableSlots}</b> imagen(es) más.<br><br>
               Elimina alguna imagen existente si deseas añadir una nueva.`,
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#3b82f6',
        customClass: { popup: 'rounded-2xl shadow-xl' }
      });
      e.target.value = '';
      return;
    }
  
    const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15MB antes de compresión
    const oversizedFiles = files.filter(file => file.size > MAX_FILE_SIZE);
    if (oversizedFiles.length > 0) {
      Swal.fire({
        icon: 'error',
        title: 'Archivos muy pesados',
        text: `Las siguientes imágenes superan 15MB: ${oversizedFiles.map(f => f.name).join(', ')}`,
        confirmButtonColor: '#ef4444'
      });
      e.target.value = '';
      return;
    }
  
    let loadingAlert;
    try {
      loadingAlert = Swal.fire({
        title: 'Optimizando imágenes...',
        html: 'Comprimiendo y preservando calidad HD para carga instantánea...',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });
  
      // Compresión inteligente: reduce el peso drásticamente (~85-90%) manteniendo nitidez HD
      const compressionOptions = {
        maxSizeMB: 0.35, // ~350KB máximo (ultra ligero)
        maxWidthOrHeight: 1440, // Gran nitidez HD
        useWebWorker: true,
        fileType: 'image/webp',
        initialQuality: 0.85, // 85% calidad óptica profesional
        alwaysKeepResolution: false,
        preserveExif: false,
        onProgress: (progress) => {
          if (loadingAlert) {
            loadingAlert.update({
              html: `Optimizando imágenes...<br><small class="text-gray-500">${Math.round(progress)}% completado</small>`
            });
          }
        }
      };
  
      const compressedFiles = await Promise.all(
        files.map(async (file) => {
          try {
            if (!file.type.match('image.*')) {
              throw new Error(`El archivo ${file.name} no es una imagen válida`);
            }
            const compressed = await imageCompression(file, compressionOptions);
            const cleanBase = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_");
            const newName = `${cleanBase}.webp`;
            return new File([compressed], newName, { type: 'image/webp' });
          } catch (error) {
            console.error(`Error optimizando ${file.name}:`, error);
            return file;
          }
        })
      );
  
      const newPreviews = compressedFiles.map(file => URL.createObjectURL(file));
  
      setImages(prev => [...prev, ...compressedFiles]);
      setImagePreviews(prev => [...prev, ...newPreviews]);
  
      await loadingAlert.close();
  
      Swal.fire({
        icon: 'success',
        title: '¡Imágenes optimizadas!',
        text: `Se agregaron ${compressedFiles.length} imagen(es) con compresión HD ligera`,
        timer: 1800,
        showConfirmButton: false
      });
  
    } catch (error) {
      console.error("Error general al procesar imágenes:", error);
      if (loadingAlert) await loadingAlert.close();
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Hubo un problema al procesar las imágenes. Intenta de nuevo.',
        confirmButtonColor: '#ef4444'
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleImageRemove = (index) => {
    const newImages = images.filter((_, i) => i !== index);
    const newPreviews = imagePreviews.filter((_, i) => i !== index);

    if (imagePreviews[index] && imagePreviews[index].startsWith('blob:')) {
      URL.revokeObjectURL(imagePreviews[index]);
    }

    setImages(newImages);
    setImagePreviews(newPreviews);
  };

  const handleCategoryChange = (categoryId) => {
    if (selectedCategories.includes(categoryId)) {
      setSelectedCategories(
        selectedCategories.filter((id) => id !== categoryId)
      );
    } else {
      setSelectedCategories([...selectedCategories, categoryId]);
    }
  };

  const handlePriceToggle = () => {
    setIsPriceEnabled(!isPriceEnabled);
    // Si se desactiva el precio, limpiar el campo de precio
    if (isPriceEnabled && price) {
      setPrice("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (images.length > 3) {
      Swal.fire({
        icon: 'error',
        title: 'Demasiadas imágenes',
        html: `El límite máximo es de 3 imágenes por producto.<br><br>
               Actualmente tienes ${images.length} imágenes seleccionadas.<br>
               Por favor elimina ${images.length - 3} imagen(es) antes de guardar.`,
        confirmButtonText: 'Entendido'
      });
      return;
    }

    if (!productName || !description || images.length === 0) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Nombre, descripción y al menos una imagen son obligatorios",
      });
      return;
    }

    // Validar que si el precio está habilitado, tenga un valor válido
    if (isPriceEnabled && (!price || parseFloat(price) <= 0)) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Por favor ingresa un precio válido mayor a 0",
      });
      return;
    }

    setIsProcessing(true);
    
    Swal.fire({
      title: isEditMode ? "Actualizando producto..." : "Creando producto...",
      html: "Subiendo imágenes optimizadas a la carpeta de tu catálogo en la nube...",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      const catalogFolder = getCatalogFolderName();

      const imageUrls = await Promise.all(
        images.map(async (image, idx) => {
          if (typeof image === "string") return image;
          const cleanName = (image.name || `image_${idx}.webp`).replace(/[^a-zA-Z0-9.-]/g, '_');
          const storagePath = `catalogs/${catalogFolder}/products/${Date.now()}_${idx}_${cleanName}`;
          const imageRef = ref(storage, storagePath);
          await uploadBytes(imageRef, image, {
            contentType: image.type || 'image/webp'
          });
          return getDownloadURL(imageRef);
        })
      );

      const productData = {
        name: productName,
        description: description,
        price: isPriceEnabled && price ? parseFloat(price) : null,
        stock: stock !== "" ? parseInt(stock) : null,
        image_url: imageUrls.length > 0 ? imageUrls[0] : null,
        category_id: selectedCategories.length > 0 ? selectedCategories[0] : null,
        catalog_id: catalogId,
        status: 'available',
        is_offer: false
      };

      if (!catalogId) {
        throw new Error("Catalog ID is missing");
      }

      if (isEditMode) {
        const resp = await apiFetch(`products/${productId}`, {
          method: 'PUT',
          body: JSON.stringify(productData)
        });
        if (!resp.success) throw new Error(resp.message || 'Error updating product');
        
        Swal.fire({
          icon: "success",
          title: "¡Éxito!",
          text: "Producto actualizado exitosamente",
          timer: 1500,
          showConfirmButton: false
        });
      } else {
        const resp = await apiFetch(`products`, {
          method: 'POST',
          body: JSON.stringify(productData)
        });
        if (!resp.success) throw new Error(resp.message || 'Error adding product');

        Swal.fire({
          icon: "success",
          title: "¡Éxito!",
          text: "Producto agregado exitosamente",
          timer: 1500,
          showConfirmButton: false
        });
      }

      onSuccess && onSuccess();
      onClose();
    } catch (error) {
      console.error("Error adding/updating product:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancel = () => {
    onClose();
  };

  if (!isOpen) return null;

  if (loading) {
    return (
      <div className="fixed inset-0 bg-white bg-opacity-90 z-50 flex flex-col items-center justify-center min-h-screen">
        <div className="relative w-24 h-24 mb-8">
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 animate-pulse opacity-75"></div>
          <div className="absolute inset-2 rounded-full bg-white flex items-center justify-center">
            <svg
              className="w-12 h-12 text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
              />
            </svg>
          </div>
        </div>
  
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Cargando catálogo</h2>
        <p className="text-gray-600 mb-8">Preparando todo para ti...</p>
  
        <div className="w-64 bg-gray-200 rounded-full h-2.5 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-400 to-purple-500 h-2.5 rounded-full animate-progress"></div>
        </div>
  
        <style jsx>{`
          @keyframes progress {
            0% { width: 0%; }
            50% { width: 80%; }
            100% { width: 100%; }
          }
          .animate-progress {
            animation: progress 2s ease-in-out infinite;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-surface-container-lowest rounded-3xl shadow-2xl border border-outline-variant/30 w-full max-w-4xl max-h-[90vh] overflow-y-auto relative animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header fijo */}
        <div className="sticky top-0 z-10 bg-surface-container-lowest/90 backdrop-blur-md border-b border-outline-variant/30 px-6 py-4 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-on-surface">
              {isEditMode ? "Editar Producto" : "Nuevo Producto"}
            </h2>
            <p className="text-sm text-on-surface-variant mt-1">
              {catalogInfo?.title ? `Catálogo: ${catalogInfo.title}` : "Completa la información de tu producto"}
            </p>
          </div>
          <button 
            onClick={handleCancel}
            className="p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-variant rounded-full transition-colors"
          >
            <FiX className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-10 space-y-10">
            
            {/* Información Básica */}
            <div className="space-y-8">
              <h2 className="text-headline-md font-bold text-on-surface border-b border-outline-variant/20 pb-4">
                Información Básica
              </h2>

              {/* Nombre del Producto */}
              <div>
                <label className="block font-label-md font-bold text-on-surface-variant mb-2">
                  Nombre del Producto *
                </label>
                <input
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="w-full p-4 bg-surface-container-low text-on-surface border border-outline-variant/30 rounded-[16px] outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
                  placeholder="Ej: Camiseta Premium"
                  required
                  disabled={isProcessing}
                />
              </div>

              {/* Descripción */}
              <div>
                <label className="block font-label-md font-bold text-on-surface-variant mb-2">
                  Descripción *
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-4 bg-surface-container-low text-on-surface border border-outline-variant/30 rounded-[16px] outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200 h-32 resize-none"
                  placeholder="Describe tu producto, características, materiales..."
                  required
                  disabled={isProcessing}
                ></textarea>
              </div>

              {/* Precio */}
              <div className="bg-surface-container-low/50 p-6 rounded-[24px] border border-outline-variant/20">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <span className="material-symbols-outlined text-primary mr-2 text-[24px]">payments</span>
                    <label className="block font-label-md font-bold text-on-surface">
                      Precio del Producto
                    </label>
                  </div>
                  
                  {/* Switch Precio */}
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setIsPriceEnabled(!isPriceEnabled)}
                      className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                        isPriceEnabled ? 'bg-primary' : 'bg-outline-variant'
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                          isPriceEnabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                    <span className="text-body-sm text-on-surface-variant font-medium">Habilitar precio</span>
                  </div>
                </div>
                
                {isPriceEnabled ? (
                  <div className="space-y-3">
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-on-surface-variant">$</span>
                      <input
                        type="number"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="w-full p-4 pl-8 bg-surface-container-lowest text-on-surface border border-outline-variant/30 rounded-[16px] outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
                        placeholder="0.00"
                        min="0"
                        step="0.01"
                        required
                        disabled={isProcessing}
                      />
                    </div>
                    <p className="text-body-sm text-on-surface-variant">
                      El precio se mostrará a los clientes en tu catálogo
                    </p>
                  </div>
                ) : (
                  <div className="text-center py-4 bg-tertiary-container rounded-[16px]">
                    <p className="text-on-tertiary-container font-bold font-label-md">
                      El precio no se mostrará en el catálogo
                    </p>
                    <p className="text-on-tertiary-container/80 text-body-sm mt-1">
                      Los clientes deberán consultar el precio por WhatsApp
                    </p>
                  </div>
                )}
              </div>

              {/* Input Stock */}
              <div className="bg-surface-container-low/50 p-6 rounded-[24px] border border-outline-variant/20">
                <div className="flex items-center mb-4">
                  <span className="material-symbols-outlined text-primary mr-2 text-[24px]">inventory</span>
                  <label className="block font-label-md font-bold text-on-surface">
                    Inventario (Stock)
                  </label>
                </div>
                <input
                  type="number"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full p-4 bg-surface-container-lowest text-on-surface border border-outline-variant/30 rounded-[16px] outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
                  placeholder="Ej: 50"
                  min="0"
                  disabled={isProcessing}
                />
                <p className="text-body-sm text-on-surface-variant mt-2">Déjalo en blanco si el stock es ilimitado.</p>
              </div>

              {/* Categorías */}
              <div>
                <div className="flex items-center mb-4">
                  <span className="material-symbols-outlined text-primary mr-2 text-[24px]">category</span>
                  <label className="block font-label-md font-bold text-on-surface">
                    Categorías
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {categories.map((category) => (
                    <div
                      key={category.id}
                      onClick={() => !isProcessing && handleCategoryChange(category.id)}
                      className={`p-4 border rounded-[16px] cursor-pointer transition-all duration-200 ${
                        selectedCategories.includes(category.id)
                          ? "border-primary bg-primary-container text-on-primary-container font-bold shadow-sm"
                          : "border-outline-variant/30 bg-surface-container-low text-on-surface hover:border-outline-variant hover:bg-surface-container"
                      } ${
                        isProcessing ? 'opacity-50 cursor-not-allowed' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-label-md">{category.name}</span>
                        {selectedCategories.includes(category.id) && (
                          <span className="material-symbols-outlined text-[20px]">check_circle</span>
                        )}
                      </div>
                    </div>
                  ))}
                  {categories.length === 0 && (
                    <div className="col-span-full text-center py-8 bg-surface-container-low rounded-[24px] border-2 border-dashed border-outline-variant/50">
                      <span className="material-symbols-outlined text-[48px] text-outline mb-3">sell</span>
                      <p className="text-on-surface-variant font-label-md">No hay categorías disponibles</p>
                      <p className="text-body-sm text-outline mt-1">Crea categorías desde tu catálogo</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Imágenes */}
              <div>
                <div className="flex items-center mb-4">
                  <span className="material-symbols-outlined text-primary mr-2 text-[24px]">imagesmode</span>
                  <label className="block font-label-md font-bold text-on-surface">
                    Imágenes del Producto *
                  </label>
                </div>
                
                {/* Upload Area */}
                <div className="border-2 border-dashed border-outline-variant/50 rounded-[24px] p-8 text-center hover:bg-surface-container-low transition-colors duration-200 mb-8 cursor-pointer relative group">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    disabled={isProcessing}
                  />
                  <div className={`flex flex-col items-center ${
                    isProcessing ? 'opacity-50 cursor-not-allowed' : ''
                  }`}>
                    <span className="material-symbols-outlined text-[48px] text-outline group-hover:text-primary transition-colors mb-4">cloud_upload</span>
                    <span className="font-headline-sm font-bold text-on-surface mb-2">
                      Haz clic para subir imágenes
                    </span>
                    <span className="text-body-sm text-on-surface-variant">
                      Máximo 3 imágenes • Optimización HD automática
                    </span>
                    <span className="text-label-sm font-bold text-primary mt-4 bg-primary-container px-4 py-1.5 rounded-full">
                      Actualmente tienes {images.length}/3 imágenes
                    </span>
                  </div>
                </div>

                {/* Image Previews */}
                {imagePreviews.length > 0 && (
                  <div className="bg-surface-container-low/30 p-6 rounded-[24px] border border-outline-variant/20">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-label-md font-bold text-on-surface">
                        Vista previa
                      </h4>
                      <span className="text-label-sm font-bold text-tertiary bg-tertiary-container px-3 py-1 rounded-full">
                        HD WebP Optimizado
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      {imagePreviews.map((preview, index) => (
                        <div key={index} className="relative group rounded-[16px] overflow-hidden shadow-sm border border-outline-variant/20">
                          <img
                            src={preview}
                            alt={`Vista previa ${index + 1}`}
                            className="w-full h-40 object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <button
                            type="button"
                            onClick={() => !isProcessing && handleImageRemove(index)}
                            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-error text-on-error flex items-center justify-center shadow-lg transform scale-0 group-hover:scale-100 transition-all duration-200"
                            disabled={isProcessing}
                          >
                            <span className="material-symbols-outlined text-[18px]">close</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Botones de Acción */}
            <div className="flex flex-col sm:flex-row gap-4 pt-8 border-t border-outline-variant/20">
              <button
                type="button"
                onClick={handleCancel}
                className={`flex-1 bg-surface-container-low text-on-surface hover:bg-surface-container-high py-4 rounded-full font-label-md font-bold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                  isProcessing ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                disabled={isProcessing}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className={`flex-1 bg-primary text-on-primary hover:bg-primary/90 py-4 rounded-full font-label-md font-bold shadow-sm transition-transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none ${
                  isProcessing ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {isProcessing ? (
                  <div className="flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined text-[20px] animate-spin">sync</span>
                    {isEditMode ? 'Actualizando Producto...' : 'Creando Producto...'}
                  </div>
                ) : (
                  isEditMode ? 'Guardar Cambios' : 'Crear Producto'
                )}
              </button>
            </div>
          </form>
      </div>
    </div>
  );
}

export default ProductFormModal;
