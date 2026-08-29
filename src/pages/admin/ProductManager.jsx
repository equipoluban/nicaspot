import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../services/api';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { 
    FiPlus, FiEdit2, FiTrash2, FiSearch, FiX, FiUploadCloud, 
    FiImage, FiTrash, FiLink, FiCheckCircle, FiTag, FiFolder, 
    FiCheck, FiLayers, FiFilter, FiFolderPlus, FiList,
    FiDownload, FiTrendingUp, FiTrendingDown, FiClock, FiFileText,
    FiBox, FiRefreshCw, FiArrowUpRight, FiArrowDownRight
} from 'react-icons/fi';
import { storage } from '../../services/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import imageCompression from 'browser-image-compression';
import { exportInventoryToExcel, exportInventoryToPDF } from '../../utils/inventoryReports';

const ProductManager = () => {
    const [products, setProducts] = useState([]);
    const [catalogs, setCatalogs] = useState([]);
    const [profile, setProfile] = useState(null);
    const [categories, setCategories] = useState([]);
    const navigate = useNavigate();
    const [selectedCatalogId, setSelectedCatalogId] = useState('');
    const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('');
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    // Stock Adjustment Modal State
    const [stockModalOpen, setStockModalOpen] = useState(false);
    const [stockProduct, setStockProduct] = useState(null);
    const [stockType, setStockType] = useState('restock'); // 'restock' | 'external_sale' | 'adjustment'
    const [stockQty, setStockQty] = useState('');
    const [stockRef, setStockRef] = useState('');
    const [stockNotes, setStockNotes] = useState('');
    const [savingStock, setSavingStock] = useState(false);

    // Stock Movements Kardex Modal State
    const [historyModalOpen, setHistoryModalOpen] = useState(false);
    const [historyProduct, setHistoryProduct] = useState(null);
    const [movements, setMovements] = useState([]);
    const [loadingMovements, setLoadingMovements] = useState(false);

    // Category Manager Modal state
    const [categoryModalOpen, setCategoryModalOpen] = useState(false);
    const [categorySearch, setCategorySearch] = useState('');
    const [categoryForm, setCategoryForm] = useState({ name: '', description: '' });
    const [editingCategory, setEditingCategory] = useState(null);
    const [savingCategory, setSavingCategory] = useState(false);

    // Quick inline category create inside product modal
    const [showQuickCategory, setShowQuickCategory] = useState(false);
    const [quickCategoryName, setQuickCategoryName] = useState('');
    const [creatingQuickCategory, setCreatingQuickCategory] = useState(false);

    // Image upload states (Max 3)
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [previewUrls, setPreviewUrls] = useState([]);
    const [showManualUrl, setShowManualUrl] = useState(false);
    const [isProcessingImages, setIsProcessingImages] = useState(false);

    // Product Form state
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        original_price: '',
        is_offer: false,
        offer_price: '',
        stock: '',
        catalog_id: '',
        category_id: '',
        image_url: '',
        status: 'available'
    });

    const loadProducts = async () => {
        setLoading(true);
        try {
            let url = `products?search=${encodeURIComponent(search)}&limit=50`;
            if (selectedCatalogId && selectedCatalogId !== 'all') {
                url += `&catalog_id=${encodeURIComponent(selectedCatalogId)}`;
            }
            if (selectedCategoryFilter) {
                url += `&category_id=${encodeURIComponent(selectedCategoryFilter)}`;
            }
            const resp = await apiFetch(url);
            if (resp.success) setProducts(resp.data);
        } catch (error) {
            console.error("Error loading products:", error);
        } finally {
            setLoading(false);
        }
    };

    const loadCategories = async () => {
        try {
            const resp = await apiFetch('categories');
            if (resp && resp.success) {
                setCategories(resp.data);
            }
        } catch (err) {
            console.error("Error loading categories:", err);
        }
    };

    useEffect(() => {
        const fetchCatalogsAndProfile = async () => {
            try {
                const [catalogsResp, profileResp] = await Promise.all([
                    apiFetch('catalogs/list'),
                    apiFetch('users/me')
                ]);
                
                if (profileResp.success) {
                    setProfile(profileResp.data);
                }

                if (catalogsResp && catalogsResp.data) {
                    setCatalogs(catalogsResp.data);
                    if (catalogsResp.data.length > 0) {
                        setSelectedCatalogId(catalogsResp.data[0].id);
                    }
                }
            } catch (err) {
                console.error("Error loading initial data:", err);
            }
        };
        fetchCatalogsAndProfile();
        loadCategories();
    }, []);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            loadProducts();
        }, 300);
        return () => clearTimeout(delayDebounceFn);
    }, [search, selectedCategoryFilter, selectedCatalogId]);

    const handleNewProductClick = () => {
        const isFree = !profile?.subscription || (profile.subscription.typeName && profile.subscription.typeName.toLowerCase().includes('gratis')) || profile.plan_id === 'free';
        const isPro = profile?.subscription?.typeName && profile.subscription.typeName.toLowerCase().includes('pro');
        
        if (isFree && products.length >= 10) {
            Swal.fire({
                icon: 'warning',
                title: 'Límite alcanzado',
                text: 'Tu plan actual permite un máximo de 10 productos. Obtén un plan de pago para subir hasta 50 productos por catálogo.',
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

        if (isPro && products.length >= 50) {
            Swal.fire({
                icon: 'warning',
                title: 'Límite alcanzado',
                text: 'Tu plan Profesional permite un máximo de 50 productos. Contacta con soporte si necesitas más capacidad.',
            });
            return;
        }

        handleOpenModal();
    };

    const handleOpenModal = (product = null) => {
        // Limpiar blobs previos
        previewUrls.forEach(url => {
            if (url && url.startsWith('blob:')) URL.revokeObjectURL(url);
        });

        setSelectedFiles([]);
        setShowManualUrl(false);
        setShowQuickCategory(false);
        setQuickCategoryName('');

        if (product) {
            setEditingProduct(product);
            setFormData({
                name: product.name,
                description: product.description || '',
                price: product.price,
                original_price: product.original_price || '',
                is_offer: product.is_offer === 1,
                offer_price: product.offer_price || '',
                stock: product.stock !== null && product.stock !== undefined ? product.stock : '',
                catalog_id: product.catalog_id || (selectedCatalogId && selectedCatalogId !== 'all' ? selectedCatalogId : (catalogs[0]?.id || '')),
                category_id: product.category_id || '',
                image_url: product.image_url || '',
                status: product.status || 'available'
            });
            if (product.image_url) {
                setPreviewUrls([product.image_url]);
            } else {
                setPreviewUrls([]);
            }
        } else {
            setEditingProduct(null);
            setFormData({
                name: '',
                description: '',
                price: '',
                original_price: '',
                is_offer: false,
                offer_price: '',
                stock: '',
                catalog_id: selectedCatalogId && selectedCatalogId !== 'all' ? selectedCatalogId : (catalogs[0]?.id || ''),
                category_id: selectedCategoryFilter || '',
                image_url: '',
                status: 'available'
            });
            setPreviewUrls([]);
        }
        setModalOpen(true);
    };

    const getCatalogFolderName = () => {
        const chosenCatalog = catalogs.find(c => String(c.id) === String(selectedCatalogId));
        const rawName = chosenCatalog?.title || chosenCatalog?.name || chosenCatalog?.slug || formData.name || "general";
        return rawName
            .toString()
            .trim()
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9-_]/g, "_");
    };

    // Crear categoría rápida desde el modal de producto
    const handleQuickCreateCategory = async (e) => {
        e.preventDefault();
        if (!quickCategoryName.trim()) return;

        try {
            setCreatingQuickCategory(true);
            const resp = await apiFetch('categories', {
                method: 'POST',
                body: JSON.stringify({
                    name: quickCategoryName.trim(),
                    catalog_id: formData.catalog_id ? parseInt(formData.catalog_id) : (selectedCatalogId && selectedCatalogId !== 'all' ? parseInt(selectedCatalogId) : null)
                })
            });

            if (resp.success && resp.data) {
                const createdCat = resp.data;
                setCategories(prev => [...prev, createdCat]);
                setFormData(prev => ({ ...prev, category_id: createdCat.id }));
                setQuickCategoryName('');
                setShowQuickCategory(false);
                Swal.fire({
                    icon: 'success',
                    title: 'Categoría creada y asignada',
                    text: `La categoría "${createdCat.name}" se asignó a este producto.`,
                    timer: 1500,
                    showConfirmButton: false
                });
            } else {
                throw new Error(resp.message || 'Error al crear la categoría');
            }
        } catch (error) {
            console.error("Error creando categoría rápida:", error);
            Swal.fire('Error', error.message || 'No se pudo crear la categoría.', 'error');
        } finally {
            setCreatingQuickCategory(false);
        }
    };

    // Manejo de guardado en el Modal de Gestión de Categorías
    const handleSaveCategory = async (e) => {
        e.preventDefault();
        if (!categoryForm.name.trim()) return;

        setSavingCategory(true);
        try {
            if (editingCategory) {
                const resp = await apiFetch(`categories/${editingCategory.id}`, {
                    method: 'PUT',
                    body: JSON.stringify({
                        name: categoryForm.name.trim(),
                        description: categoryForm.description.trim()
                    })
                });

                if (resp.success) {
                    Swal.fire('¡Actualizado!', 'La categoría ha sido actualizada.', 'success');
                    setEditingCategory(null);
                    setCategoryForm({ name: '', description: '' });
                    loadCategories();
                    loadProducts();
                } else {
                    throw new Error(resp.message);
                }
            } else {
                const resp = await apiFetch('categories', {
                    method: 'POST',
                    body: JSON.stringify({
                        name: categoryForm.name.trim(),
                        description: categoryForm.description.trim()
                    })
                });

                if (resp.success) {
                    Swal.fire('¡Creada!', 'La categoría ha sido creada con éxito.', 'success');
                    setCategoryForm({ name: '', description: '' });
                    loadCategories();
                } else {
                    throw new Error(resp.message);
                }
            }
        } catch (error) {
            console.error("Error guardando categoría:", error);
            Swal.fire('Error', error.message || 'No se pudo guardar la categoría.', 'error');
        } finally {
            setSavingCategory(false);
        }
    };

    // Eliminar categoría
    const handleDeleteCategory = async (catId, catName) => {
        const result = await Swal.fire({
            title: `¿Eliminar "${catName}"?`,
            text: "Los productos asociados no se eliminarán, pero quedarán sin categoría.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                const resp = await apiFetch(`categories/${catId}`, { method: 'DELETE' });
                if (resp.success) {
                    Swal.fire('Eliminada', 'La categoría fue eliminada.', 'success');
                    if (formData.category_id === catId) {
                        setFormData(prev => ({ ...prev, category_id: '' }));
                    }
                    if (selectedCategoryFilter === String(catId)) {
                        setSelectedCategoryFilter('');
                    }
                    loadCategories();
                    loadProducts();
                } else {
                    throw new Error(resp.message);
                }
            } catch (error) {
                console.error("Error eliminando categoría:", error);
                Swal.fire('Error', 'No se pudo eliminar la categoría.', 'error');
            }
        }
    };

    const handleImageSelect = async (e) => {
        const files = Array.from(e.target.files);
        if (!files || files.length === 0) return;

        const MAX_IMAGES = 3;
        const currentCount = previewUrls.length;
        const totalAfter = currentCount + files.length;

        if (totalAfter > MAX_IMAGES) {
            const available = Math.max(0, MAX_IMAGES - currentCount);
            Swal.fire({
                icon: 'warning',
                title: 'Límite de imágenes (Máximo 3)',
                html: `Solo puedes subir hasta <b>3 imágenes</b> por producto.<br><br>Actualmente tienes <b>${currentCount}</b>. Puedes agregar hasta <b>${available}</b> más.`,
                confirmButtonColor: '#3b82f6'
            });
            e.target.value = '';
            return;
        }

        const loadingAlert = Swal.fire({
            title: 'Optimizando imágenes...',
            html: 'Comprimiendo a HD WebP de bajo peso sin perder calidad...',
            allowOutsideClick: false,
            didOpen: () => Swal.showLoading()
        });

        try {
            setIsProcessingImages(true);
            const compressionOptions = {
                maxSizeMB: 0.35,
                maxWidthOrHeight: 1440,
                useWebWorker: true,
                fileType: 'image/webp',
                initialQuality: 0.85,
                alwaysKeepResolution: false,
                preserveExif: false
            };

            const compressed = await Promise.all(
                files.map(async (file) => {
                    try {
                        if (!file.type.match('image.*')) return file;
                        const comp = await imageCompression(file, compressionOptions);
                        const cleanBase = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_");
                        return new File([comp], `${cleanBase}.webp`, { type: 'image/webp' });
                    } catch (err) {
                        console.error("Error optimizando imagen:", err);
                        return file;
                    }
                })
            );

            const newPreviews = compressed.map(file => URL.createObjectURL(file));

            setSelectedFiles(prev => [...prev, ...compressed]);
            setPreviewUrls(prev => [...prev, ...newPreviews]);
            await loadingAlert.close();

            Swal.fire({
                icon: 'success',
                title: '¡Imágenes listas!',
                text: `Se agregaron ${compressed.length} imagen(es) optimizadas`,
                timer: 1500,
                showConfirmButton: false
            });
        } catch (error) {
            console.error("Error procesando imágenes:", error);
            if (loadingAlert) await loadingAlert.close();
            Swal.fire('Error', 'No se pudieron procesar las imágenes.', 'error');
        } finally {
            setIsProcessingImages(false);
            e.target.value = '';
        }
    };

    const handleRemoveImage = (index) => {
        const targetUrl = previewUrls[index];
        if (targetUrl && targetUrl.startsWith('blob:')) {
            URL.revokeObjectURL(targetUrl);
        }

        const updatedPreviews = previewUrls.filter((_, i) => i !== index);
        const updatedFiles = selectedFiles.filter((_, i) => i !== index);

        setPreviewUrls(updatedPreviews);
        setSelectedFiles(updatedFiles);

        if (updatedPreviews.length === 0) {
            setFormData(prev => ({ ...prev, image_url: '' }));
        } else if (!updatedPreviews[0].startsWith('blob:')) {
            setFormData(prev => ({ ...prev, image_url: updatedPreviews[0] }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (previewUrls.length === 0 && !formData.image_url) {
            Swal.fire({
                icon: 'warning',
                title: 'Imagen requerida',
                text: 'Por favor sube al menos una imagen para tu producto.',
                confirmButtonColor: '#3b82f6'
            });
            return;
        }

        let finalImageUrl = formData.image_url;

        // Si hay archivos seleccionados para subir a Firebase Storage
        if (selectedFiles.length > 0) {
            Swal.fire({
                title: 'Subiendo imágenes...',
                html: 'Guardando imágenes optimizadas en Firebase Storage...',
                allowOutsideClick: false,
                didOpen: () => Swal.showLoading()
            });

            try {
                const catalogFolder = getCatalogFolderName();
                const uploadedUrls = await Promise.all(
                    selectedFiles.map(async (file, idx) => {
                        const cleanName = (file.name || `image_${idx}.webp`).replace(/[^a-zA-Z0-9.-]/g, '_');
                        const storagePath = `catalogs/${catalogFolder}/products/${Date.now()}_${idx}_${cleanName}`;
                        const imageRef = ref(storage, storagePath);
                        await uploadBytes(imageRef, file, { contentType: 'image/webp' });
                        const downloadUrl = await getDownloadURL(imageRef);

                        // Registrar en la galería de medios para reutilización futura
                        try {
                            await apiFetch('media/register', {
                                method: 'POST',
                                body: JSON.stringify({
                                    file_path: downloadUrl,
                                    thumbnail_path: downloadUrl,
                                    medium_path: downloadUrl,
                                    original_name: file.name,
                                    file_size: file.size || 0,
                                    mime_type: 'image/webp',
                                    category: 'products'
                                })
                            });
                        } catch (regErr) {
                            // No bloquear el flujo si falla el registro en galería
                            console.warn("No se pudo registrar imagen en galería:", regErr);
                        }

                        return downloadUrl;
                    })
                );

                const existingRemoteUrls = previewUrls.filter(url => !url.startsWith('blob:'));
                const allUrls = [...existingRemoteUrls, ...uploadedUrls];
                finalImageUrl = allUrls[0] || '';
            } catch (err) {
                console.error("Error subiendo imágenes a Firebase:", err);
                Swal.fire('Error', 'No se pudieron subir las imágenes a Firebase Storage.', 'error');
                return;
            }
        }
        
        const catalogToSave = formData.catalog_id ? parseInt(formData.catalog_id) : (selectedCatalogId && selectedCatalogId !== 'all' ? parseInt(selectedCatalogId) : null);
        
        if (!catalogToSave) {
            Swal.fire('Error', 'Debes seleccionar un catálogo para este producto.', 'error');
            return;
        }

        const payload = {
            ...formData,
            catalog_id: catalogToSave,
            image_url: finalImageUrl,
            category_id: formData.category_id ? parseInt(formData.category_id) : null,
            price: parseFloat(formData.price),
            original_price: formData.original_price ? parseFloat(formData.original_price) : null,
            offer_price: formData.offer_price ? parseFloat(formData.offer_price) : null,
            stock: formData.stock !== '' ? parseInt(formData.stock) : null,
        };

        try {
            let resp;
            if (editingProduct) {
                resp = await apiFetch(`products/${editingProduct.id}`, { method: 'PUT', body: JSON.stringify(payload) });
            } else {
                resp = await apiFetch(`products`, { method: 'POST', body: JSON.stringify(payload) });
            }

            if (resp.success) {
                Swal.fire('¡Éxito!', `Producto ${editingProduct ? 'actualizado' : 'creado'} correctamente con su categoría asignada.`, 'success');
                setModalOpen(false);
                loadProducts();
                loadCategories();
            } else {
                throw new Error(resp.message);
            }
        } catch (error) {
            console.error(error);
            Swal.fire('Error', 'No se pudo guardar el producto.', 'error');
        }
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: '¿Estás seguro?',
            text: "Esta acción eliminará el producto del inventario.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                const resp = await apiFetch(`products/${id}`, { method: 'DELETE' });
                if (resp.success) {
                    Swal.fire('¡Eliminado!', 'El producto ha sido eliminado.', 'success');
                    loadProducts();
                    loadCategories();
                } else {
                    throw new Error(resp.message);
                }
            } catch (error) {
                console.error(error);
                Swal.fire('Error', 'No se pudo eliminar el producto.', 'error');
            }
        }
    };

    // ==========================================
    // INVENTARIO: ACCIONES Y EXPORTACIÓN
    // ==========================================
    const handleOpenStockModal = (product, defaultType = 'restock') => {
        setStockProduct(product);
        setStockType(defaultType);
        setStockQty('');
        setStockRef(defaultType === 'restock' ? 'Reabastecimiento de Proveedor' : defaultType === 'external_sale' ? 'Venta Externa (Fuera de Catálogo)' : 'Conteo Físico');
        setStockNotes('');
        setStockModalOpen(true);
    };

    const handleSaveStockAdjust = async (e) => {
        e.preventDefault();
        if (!stockProduct) return;
        const qtyNum = parseInt(stockQty);
        if (isNaN(qtyNum) || qtyNum < 0) {
            Swal.fire('Cantidad inválida', 'Ingresa una cantidad entera mayor o igual a 0.', 'warning');
            return;
        }

        setSavingStock(true);
        try {
            const resp = await apiFetch(`products/${stockProduct.id}/stock-adjust`, {
                method: 'POST',
                body: JSON.stringify({
                    type: stockType,
                    quantity: qtyNum,
                    reference: stockRef,
                    notes: stockNotes
                })
            });

            if (resp && resp.success) {
                Swal.fire({
                    icon: 'success',
                    title: '¡Inventario Actualizado!',
                    text: resp.message || `Nuevo stock: ${resp.data.new_stock} unidades.`,
                    timer: 2000,
                    showConfirmButton: false
                });
                setStockModalOpen(false);
                loadProducts();
            } else {
                Swal.fire('Error', resp?.message || 'No se pudo actualizar el stock.', 'error');
            }
        } catch (err) {
            Swal.fire('Error', err.message || 'Error de conexión', 'error');
        } finally {
            setSavingStock(false);
        }
    };

    const handleOpenHistoryModal = async (product = null) => {
        setHistoryProduct(product);
        setHistoryModalOpen(true);
        setLoadingMovements(true);
        try {
            const url = product ? `products/${product.id}/stock-history` : `products/stock-movements?limit=100`;
            const resp = await apiFetch(url);
            if (resp && resp.success) {
                if (product) {
                    setMovements(resp.data?.movements || []);
                } else {
                    setMovements(resp.data || []);
                }
            }
        } catch (err) {
            console.error("Error loading movements:", err);
        } finally {
            setLoadingMovements(false);
        }
    };

    const handleExportExcel = async () => {
        try {
            const catName = catalogs.find(c => String(c.id) === String(selectedCatalogId))?.title || 'Catálogo General';
            let fullMovements = movements;
            if (fullMovements.length === 0) {
                try {
                    const mResp = await apiFetch('products/stock-movements?limit=100');
                    if (mResp && mResp.success) fullMovements = mResp.data;
                } catch (_) {}
            }
            exportInventoryToExcel({
                products,
                catalogName: catName,
                clientName: profile?.name || '',
                movements: fullMovements
            });
            Swal.fire({
                icon: 'success',
                title: 'Excel Descargado',
                text: 'El reporte en formato .xlsx ha sido generado exitosamente.',
                timer: 2200,
                showConfirmButton: false
            });
        } catch (err) {
            Swal.fire('Error', 'No se pudo generar el archivo Excel: ' + err.message, 'error');
        }
    };

    const handleExportPDF = () => {
        try {
            const catName = catalogs.find(c => String(c.id) === String(selectedCatalogId))?.title || 'Catálogo General';
            exportInventoryToPDF({
                products,
                catalogName: catName,
                clientName: profile?.name || ''
            });
            Swal.fire({
                icon: 'success',
                title: 'PDF Descargado',
                text: 'El reporte ejecutivo en PDF ha sido generado exitosamente.',
                timer: 2200,
                showConfirmButton: false
            });
        } catch (err) {
            Swal.fire('Error', 'No se pudo generar el archivo PDF: ' + err.message, 'error');
        }
    };

    const filteredCategories = categories.filter(c => 
        c.name.toLowerCase().includes(categorySearch.toLowerCase()) || 
        (c.description && c.description.toLowerCase().includes(categorySearch.toLowerCase()))
    );

    return (
        <div className="p-6 md:p-10 max-w-7xl mx-auto">
            {/* Header Toolbar */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                        <FiBox className="text-primary" /> Gestor de Inventario y Productos
                    </h1>
                    <p className="text-gray-500 mt-1">Control de stock en tiempo real, reabastecimiento, ventas externas y reportes.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
                    {/* Botón Exportar Excel (.xlsx) */}
                    <button
                        onClick={handleExportExcel}
                        title="Exportar archivo Excel nativo (.xlsx)"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
                    >
                        <FiDownload size={14} /> Excel (.xlsx)
                    </button>

                    {/* Botón Exportar PDF */}
                    <button
                        onClick={handleExportPDF}
                        title="Descargar reporte en PDF con métricas de inventario"
                        className="bg-red-600 hover:bg-red-700 text-white px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
                    >
                        <FiFileText size={14} /> PDF
                    </button>

                    {/* Botón Kardex / Historial */}
                    <button
                        onClick={() => handleOpenHistoryModal(null)}
                        title="Ver historial de movimientos y auditoría de inventario"
                        className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
                    >
                        <FiClock size={14} className="text-primary" /> Historial Stock
                    </button>

                    {/* Botón Categorías */}
                    <button 
                        onClick={() => {
                            setEditingCategory(null);
                            setCategoryForm({ name: '', description: '' });
                            setCategoryModalOpen(true);
                        }} 
                        className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
                    >
                        <FiFolder className="text-primary" size={14} /> Categorías ({categories.length})
                    </button>

                    {/* Botón Nuevo Producto */}
                    <button 
                        onClick={() => handleNewProductClick()} 
                        className="bg-primary hover:bg-primary/90 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
                    >
                        <FiPlus size={16} /> Nuevo Producto
                    </button>
                </div>
            </div>

            {/* Main Content Box */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {/* Search & Category Filter Bar */}
                <div className="p-4 border-b flex flex-col md:flex-row items-center justify-between gap-3 bg-gray-50/70">
                    <div className="relative w-full md:max-w-md">
                        <FiSearch className="absolute left-3.5 top-3.5 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Buscar productos por nombre..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-10 pr-4 py-2.5 w-full border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                        />
                    </div>

                    {/* Catalog Selector Filter */}
                    {catalogs.length > 0 && (
                        <div className="flex items-center gap-2 w-full md:w-auto">
                            <FiLayers className="text-gray-400 hidden sm:block" />
                            <select 
                                value={selectedCatalogId}
                                onChange={(e) => setSelectedCatalogId(e.target.value)}
                                className="p-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm text-gray-700 w-full sm:w-56 font-medium"
                            >
                                <option value="all">Todos los Catálogos ({catalogs.length})</option>
                                {catalogs.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.title || cat.name || `Catálogo #${cat.id}`}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Category Selector Filter */}
                    <div className="flex items-center gap-2 w-full md:w-auto">
                        <FiFilter className="text-gray-400 hidden sm:block" />
                        <select 
                            value={selectedCategoryFilter}
                            onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                            className="p-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm text-gray-700 w-full sm:w-56"
                        >
                            <option value="">Todas las Categorías ({categories.length})</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name} ({cat.product_count || 0})
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider font-semibold border-b">
                                <th className="p-4">Producto</th>
                                <th className="p-4">Categoría</th>
                                <th className="p-4">Precio</th>
                                <th className="p-4">Stock en Tiempo Real</th>
                                <th className="p-4">Estado</th>
                                <th className="p-4 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <>
                                {[1, 2, 3, 4, 5].map(n => (
                                    <tr key={`skel-${n}`} className="border-b border-gray-100">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 bg-gray-200 animate-pulse rounded-lg"></div>
                                                <div className="flex flex-col gap-2">
                                                    <div className="h-4 bg-gray-200 animate-pulse rounded w-32"></div>
                                                    <div className="h-3 bg-gray-200 animate-pulse rounded w-20"></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4"><div className="h-4 bg-gray-200 animate-pulse rounded w-24"></div></td>
                                        <td className="p-4"><div className="h-4 bg-gray-200 animate-pulse rounded w-16"></div></td>
                                        <td className="p-4"><div className="h-6 bg-gray-200 animate-pulse rounded-full w-20"></div></td>
                                        <td className="p-4"><div className="h-6 bg-gray-200 animate-pulse rounded-full w-24"></div></td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <div className="w-8 h-8 bg-gray-200 animate-pulse rounded-full"></div>
                                                <div className="w-8 h-8 bg-gray-200 animate-pulse rounded-full"></div>
                                                <div className="w-8 h-8 bg-gray-200 animate-pulse rounded-full"></div>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                </>
                            ) : products.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center p-12">
                                        <div className="max-w-sm mx-auto flex flex-col items-center">
                                            <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-3">
                                                <FiLayers size={28} />
                                            </div>
                                            <h4 className="font-bold text-gray-800 text-base">No hay productos disponibles</h4>
                                            <p className="text-xs text-gray-500 mt-1 mb-4 text-center">
                                                {selectedCategoryFilter ? "No hay productos asignados a esta categoría." : "Empieza creando tu primer producto o categoría para organizar tu inventario."}
                                            </p>
                                            <button onClick={() => handleOpenModal()} className="text-sm bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition">
                                                + Crear Producto
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                products.map((p) => (
                                    <tr key={p.id} className="hover:bg-primary/10/30 transition">
                                        <td className="p-4 flex items-center gap-4">
                                            <div className="w-12 h-12 bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center border border-gray-200 shadow-sm flex-shrink-0">
                                                {p.image_url ? (
                                                    <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <FiImage className="text-gray-400 text-xl" />
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-gray-900 text-sm">{p.name}</p>
                                                {p.is_offer === 1 && <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold">OFERTA</span>}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            {p.category_name ? (
                                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-primary/10 text-blue-700 border border-blue-100">
                                                    <FiFolder size={12} /> {p.category_name}
                                                </span>
                                            ) : (
                                                <span className="text-xs text-gray-400 italic">Sin categoría</span>
                                            )}
                                        </td>
                                        <td className="p-4 font-bold text-gray-800 text-sm">
                                            ${p.is_offer === 1 ? p.offer_price : p.price}
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                {p.stock !== null && p.stock !== undefined ? (
                                                    <span className={`text-xs px-2.5 py-1 rounded-full font-bold inline-flex items-center gap-1 ${
                                                        p.stock === 0 
                                                            ? 'bg-red-100 text-red-700 border border-red-200' 
                                                            : p.stock <= 5 
                                                            ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                                                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                                    }`}>
                                                        {p.stock} uds
                                                    </span>
                                                ) : (
                                                    <span className="text-xs text-gray-500 font-medium">Ilimitado</span>
                                                )}
                                                <button
                                                    onClick={() => handleOpenStockModal(p, 'restock')}
                                                    title="Ajustar Stock (Reabastecer / Salida externa)"
                                                    className="p-1 rounded-lg text-primary hover:bg-blue-50 border border-blue-200 transition"
                                                >
                                                    <FiBox size={14} />
                                                </button>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${p.status === 'available' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                                {p.status === 'available' ? 'Disponible' : p.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <button 
                                                onClick={() => handleOpenStockModal(p, 'external_sale')} 
                                                title="Registrar Venta Externa (-)" 
                                                className="text-amber-600 hover:bg-amber-50 p-2 rounded-lg mr-1 transition"
                                            >
                                                <FiTrendingDown size={16}/>
                                            </button>
                                            <button 
                                                onClick={() => handleOpenHistoryModal(p)} 
                                                title="Ver Kardex / Historial de Movimientos" 
                                                className="text-gray-600 hover:bg-gray-100 p-2 rounded-lg mr-1 transition"
                                            >
                                                <FiClock size={16}/>
                                            </button>
                                            <button onClick={() => handleOpenModal(p)} title="Editar Producto" className="text-primary hover:bg-primary/10 p-2 rounded-lg mr-1 transition"><FiEdit2 size={16}/></button>
                                            <button onClick={() => handleDelete(p.id)} title="Eliminar Producto" className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition"><FiTrash2 size={16}/></button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ======================================================== */}
            {/* MODAL DE CREACIÓN / EDICIÓN DE PRODUCTO                  */}
            {/* ======================================================== */}
            {modalOpen && (
                <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto">
                        <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white z-10">
                            <div>
                                <h3 className="text-xl font-bold text-gray-800">{editingProduct ? 'Editar Producto' : 'Nuevo Producto'}</h3>
                                <p className="text-xs text-gray-500 mt-0.5">Sube imágenes optimizadas y asigna una categoría a tu producto</p>
                            </div>
                            <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-800 p-1.5 rounded-full hover:bg-gray-100 transition"><FiX size={22}/></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-5">
                            
                            {/* Catálogo asignado */}
                            {catalogs.length > 0 && (
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Catálogo Asignado *</label>
                                    <select 
                                        required
                                        value={formData.catalog_id || ''} 
                                        onChange={e => setFormData({ ...formData, catalog_id: e.target.value })}
                                        className="w-full p-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-800 text-sm font-medium"
                                    >
                                        {catalogs.map(cat => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.title || cat.name || `Catálogo #${cat.id}`}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* SELECTOR DE CATEGORÍAS + CREACIÓN RÁPIDA */}
                            <div className="border border-blue-100 rounded-xl p-4 bg-primary/10/30">
                                <div className="flex justify-between items-center mb-1.5">
                                    <label className="text-sm font-bold text-gray-800 flex items-center gap-1.5">
                                        <FiFolder className="text-primary" /> Categoría del Producto
                                    </label>
                                    {!showQuickCategory && (
                                        <button
                                            type="button"
                                            onClick={() => setShowQuickCategory(true)}
                                            className="text-xs text-primary hover:text-blue-800 font-bold flex items-center gap-1 hover:underline"
                                        >
                                            <FiPlus size={14} /> Nueva Categoría
                                        </button>
                                    )}
                                </div>

                                {!showQuickCategory ? (
                                    <div className="flex items-center gap-2">
                                        <select 
                                            value={formData.category_id} 
                                            onChange={e => setFormData({ ...formData, category_id: e.target.value })}
                                            className="w-full p-2.5 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-800 text-sm"
                                        >
                                            <option value="">-- Sin categoría --</option>
                                            {categories
                                                .filter(cat => !formData.catalog_id || String(cat.catalog_id) === String(formData.catalog_id))
                                                .map(cat => (
                                                <option key={cat.id} value={cat.id}>
                                                    {cat.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                ) : (
                                    /* Formulario inline para crear categoría sin salir */
                                    <div className="mt-2 p-3 bg-white border border-blue-200 rounded-xl shadow-xs animate-fadeIn">
                                        <p className="text-xs font-semibold text-gray-700 mb-2">Crear nueva categoría y asignarla:</p>
                                        <div className="flex gap-2">
                                            <input 
                                                type="text"
                                                autoFocus
                                                value={quickCategoryName}
                                                onChange={e => setQuickCategoryName(e.target.value)}
                                                placeholder="Ej: Calzado, Ropa de Verano, Bebidas..."
                                                className="flex-1 p-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                            <button 
                                                type="button"
                                                disabled={creatingQuickCategory || !quickCategoryName.trim()}
                                                onClick={handleQuickCreateCategory}
                                                className="bg-primary text-white px-3 py-2 rounded-lg text-xs font-bold hover:bg-primary/90 disabled:opacity-50 transition flex items-center gap-1"
                                            >
                                                <FiCheck /> Guardar
                                            </button>
                                            <button 
                                                type="button"
                                                onClick={() => {
                                                    setShowQuickCategory(false);
                                                    setQuickCategoryName('');
                                                }}
                                                className="bg-gray-100 text-gray-600 px-3 py-2 rounded-lg text-xs hover:bg-gray-200 transition"
                                            >
                                                Cancelar
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Nombre del producto *</label>
                                <input required type="text" value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} className="w-full p-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-800" placeholder="Ej. Camiseta Algodón Premium" />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Descripción</label>
                                <textarea value={formData.description} onChange={e=>setFormData({...formData, description: e.target.value})} className="w-full p-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white h-20 resize-none text-gray-800" placeholder="Describe los detalles, materiales y beneficios del producto..." />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Precio *</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-2.5 text-gray-400 font-bold">$</span>
                                        <input required type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full pl-8 pr-3 py-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" placeholder="0.00" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Stock Disponible</label>
                                    <input type="number" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} className="w-full p-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ej: 50 (Vacío = Ilimitado)" />
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Precio Original (Opcional)</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-2.5 text-gray-400 font-bold">$</span>
                                        <input type="number" step="0.01" value={formData.original_price} onChange={e=>setFormData({...formData, original_price: e.target.value})} className="w-full pl-8 pr-3 py-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" placeholder="0.00" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Estado</label>
                                    <select 
                                        value={formData.status} 
                                        onChange={e => setFormData({...formData, status: e.target.value})}
                                        className="w-full p-2.5 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                    >
                                        <option value="available">Disponible</option>
                                        <option value="out_of_stock">Agotado</option>
                                        <option value="hidden">Oculto</option>
                                    </select>
                                </div>
                            </div>

                            {/* SECCIÓN DE SUBIDA DE IMÁGENES */}
                            <div className="border border-blue-100 rounded-xl p-4 bg-gradient-to-br from-blue-50/50 to-indigo-50/30">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-2">
                                        <FiImage className="text-primary" />
                                        <label className="block text-sm font-bold text-gray-800">
                                            Imágenes del Producto (Máximo 3) *
                                        </label>
                                    </div>
                                    <span className="text-xs bg-blue-100 text-blue-800 font-semibold px-2.5 py-0.5 rounded-full">
                                        {previewUrls.length}/3 imágenes
                                    </span>
                                </div>

                                {/* Drag & Drop / Input File Upload */}
                                {previewUrls.length < 3 && !showManualUrl && (
                                    <div className="border-2 border-dashed border-blue-300 hover:border-blue-500 rounded-xl p-6 text-center bg-white/80 transition-all cursor-pointer group mb-3">
                                        <input 
                                            type="file"
                                            multiple
                                            accept="image/*"
                                            onChange={handleImageSelect}
                                            disabled={isProcessingImages}
                                            id="product-image-file-input"
                                            className="hidden"
                                        />
                                        <label htmlFor="product-image-file-input" className="cursor-pointer flex flex-col items-center">
                                            <FiUploadCloud className="w-12 h-12 text-blue-500 mb-2 group-hover:scale-110 transition-transform" />
                                            <span className="text-sm font-semibold text-gray-700">
                                                Haz clic o arrastra para subir imágenes
                                            </span>
                                            <span className="text-xs text-gray-500 mt-1">
                                                Máximo 3 imágenes • Compresión HD WebP automática sin pérdida visual
                                            </span>
                                        </label>
                                    </div>
                                )}

                                {/* Galería de Vista Previa */}
                                {previewUrls.length > 0 && (
                                    <div className="grid grid-cols-3 gap-3 mb-3">
                                        {previewUrls.map((url, idx) => (
                                            <div key={idx} className="relative group rounded-lg overflow-hidden border border-gray-200 bg-white aspect-square shadow-sm">
                                                <img src={url} alt={`Imagen ${idx + 1}`} className="w-full h-full object-cover" />
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveImage(idx)}
                                                    className="absolute top-1.5 right-1.5 bg-red-600 text-white rounded-full p-1 shadow-md hover:bg-red-700 transition"
                                                    title="Eliminar imagen"
                                                >
                                                    <FiTrash size={12} />
                                                </button>
                                                {idx === 0 && (
                                                    <span className="absolute bottom-1.5 left-1.5 bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow">
                                                        Principal
                                                    </span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Toggle para ingresar URL manual como fallback */}
                                <div className="flex items-center justify-between pt-2 text-xs border-t border-gray-200/60">
                                    <button
                                        type="button"
                                        onClick={() => setShowManualUrl(!showManualUrl)}
                                        className="text-primary hover:underline flex items-center gap-1"
                                    >
                                        <FiLink size={12}/> {showManualUrl ? 'Ocultar URL manual' : 'O ingresar URL externa manualmente'}
                                    </button>
                                    <span className="text-gray-400">
                                        Firebase Storage Cloud
                                    </span>
                                </div>

                                {showManualUrl && (
                                    <div className="mt-2">
                                        <input 
                                            type="text" 
                                            value={formData.image_url} 
                                            onChange={e => {
                                                setFormData({ ...formData, image_url: e.target.value });
                                                if (e.target.value) setPreviewUrls([e.target.value]);
                                            }} 
                                            className="w-full p-2 border rounded-lg text-xs outline-none focus:ring-1 focus:ring-blue-500 bg-white" 
                                            placeholder="https://ejemplo.com/imagen.jpg" 
                                        />
                                    </div>
                                )}
                            </div>
                            
                            {/* Oferta */}
                            <div className="border p-4 rounded-xl bg-gray-50">
                                <label className="flex items-center gap-2 font-medium cursor-pointer">
                                    <input type="checkbox" checked={formData.is_offer} onChange={e=>setFormData({...formData, is_offer: e.target.checked})} className="w-4 h-4 text-primary rounded" />
                                    ¿Es una oferta especial?
                                </label>
                                {formData.is_offer && (
                                    <div className="mt-3">
                                        <label className="block text-sm font-semibold text-gray-700 mb-1">Precio de Oferta *</label>
                                        <div className="relative max-w-xs">
                                            <span className="absolute left-3 top-2.5 text-gray-400 font-bold">$</span>
                                            <input required={formData.is_offer} type="number" step="0.01" value={formData.offer_price} onChange={e=>setFormData({...formData, offer_price: e.target.value})} className="w-full pl-8 pr-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" placeholder="0.00" />
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t sticky bottom-0 bg-white">
                                <button type="button" onClick={() => setModalOpen(false)} className="px-5 py-2.5 border rounded-xl text-gray-700 hover:bg-gray-50 font-medium transition">Cancelar</button>
                                <button type="submit" disabled={isProcessingImages} className="px-5 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl font-medium shadow-sm transition flex items-center gap-2">
                                    <FiCheckCircle /> Guardar Producto
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ======================================================== */}
            {/* MODAL DE GESTIÓN COMPLETA DE CATEGORÍAS                  */}
            {/* ======================================================== */}
            {categoryModalOpen && (
                <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
                        {/* Modal Header */}
                        <div className="flex justify-between items-center p-6 border-b bg-white">
                            <div>
                                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                    <FiFolder className="text-primary" /> Gestión de Categorías
                                </h3>
                                <p className="text-xs text-gray-500 mt-0.5">Crea, edita y organiza las categorías de tus productos</p>
                            </div>
                            <button onClick={() => setCategoryModalOpen(false)} className="text-gray-400 hover:text-gray-800 p-1.5 rounded-full hover:bg-gray-100 transition"><FiX size={22}/></button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 overflow-y-auto flex-1 space-y-6">
                            {/* Category Form (Create / Edit) */}
                            <form onSubmit={handleSaveCategory} className="bg-gradient-to-br from-blue-50/50 to-indigo-50/30 border border-blue-100 p-5 rounded-2xl">
                                <h4 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
                                    <FiFolderPlus className="text-blue-600" /> {editingCategory ? `Editar Categoría: ${editingCategory.name}` : 'Crear Nueva Categoría'}
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1">Nombre de la Categoría *</label>
                                        <input 
                                            type="text" 
                                            required
                                            value={categoryForm.name}
                                            onChange={e => setCategoryForm({ ...categoryForm, name: e.target.value })}
                                            placeholder="Ej: Calzado Deportivo, Bebidas, Ropa..."
                                            className="w-full p-2.5 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1">Descripción corta (Opcional)</label>
                                        <input 
                                            type="text" 
                                            value={categoryForm.description}
                                            onChange={e => setCategoryForm({ ...categoryForm, description: e.target.value })}
                                            placeholder="Breve detalle sobre los artículos de esta categoría"
                                            className="w-full p-2.5 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-end gap-2">
                                    {editingCategory && (
                                        <button 
                                            type="button" 
                                            onClick={() => {
                                                setEditingCategory(null);
                                                setCategoryForm({ name: '', description: '' });
                                            }}
                                            className="px-4 py-2 text-xs font-semibold text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition"
                                        >
                                            Cancelar Edición
                                        </button>
                                    )}
                                    <button 
                                        type="submit" 
                                        disabled={savingCategory || !categoryForm.name.trim()}
                                        className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition disabled:opacity-50 flex items-center gap-1.5"
                                    >
                                        <FiCheck /> {editingCategory ? 'Actualizar Categoría' : 'Guardar Categoría'}
                                    </button>
                                </div>
                            </form>

                            {/* List of Existing Categories */}
                            <div>
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-3">
                                    <h4 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                                        <FiList className="text-gray-500" /> Categorías Registradas ({categories.length})
                                    </h4>
                                    <div className="relative w-full sm:w-56">
                                        <FiSearch className="absolute left-3 top-2.5 text-gray-400 text-xs" />
                                        <input 
                                            type="text" 
                                            placeholder="Buscar categoría..."
                                            value={categorySearch}
                                            onChange={e => setCategorySearch(e.target.value)}
                                            className="pl-8 pr-3 py-1.5 w-full border border-gray-200 rounded-lg text-xs outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                        />
                                    </div>
                                </div>

                                {filteredCategories.length === 0 ? (
                                    <div className="text-center p-8 border border-dashed border-gray-200 rounded-2xl text-gray-400 text-xs">
                                        No se encontraron categorías. Crea la primera usando el formulario superior.
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {filteredCategories.map(cat => (
                                            <div key={cat.id} className="p-4 border border-gray-200 rounded-xl bg-white hover:border-blue-300 hover:shadow-xs transition flex justify-between items-center gap-3">
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <FiFolder className="text-blue-500 flex-shrink-0" size={16} />
                                                        <span className="font-bold text-gray-800 text-sm truncate">{cat.name}</span>
                                                    </div>
                                                    {cat.description && (
                                                        <p className="text-xs text-gray-500 mt-1 truncate">{cat.description}</p>
                                                    )}
                                                    <span className="inline-block mt-2 text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                                                        {cat.product_count || 0} producto(s)
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1 flex-shrink-0">
                                                    <button 
                                                        onClick={() => {
                                                            setEditingCategory(cat);
                                                            setCategoryForm({ name: cat.name, description: cat.description || '' });
                                                        }}
                                                        title="Editar categoría"
                                                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                                    >
                                                        <FiEdit2 size={15} />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDeleteCategory(cat.id, cat.name)}
                                                        title="Eliminar categoría"
                                                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition"
                                                    >
                                                        <FiTrash2 size={15} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-4 border-t bg-gray-50 flex justify-end">
                            <button 
                                type="button" 
                                onClick={() => setCategoryModalOpen(false)} 
                                className="px-5 py-2 bg-gray-800 hover:bg-gray-900 text-white rounded-xl text-xs font-semibold transition"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ======================================================== */}
            {/* MODAL 3: AJUSTE DE STOCK / INVENTARIO RÁPIDO            */}
            {/* ======================================================== */}
            {stockModalOpen && stockProduct && (
                <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden animate-fadeIn">
                        {/* Header */}
                        <div className="p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-white/10 rounded-2xl">
                                    <FiBox className="text-xl text-blue-300" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-base">Control de Inventario</h3>
                                    <p className="text-xs text-slate-300">Ajuste y registro de existencias en tiempo real</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setStockModalOpen(false)}
                                className="text-slate-400 hover:text-white p-2 rounded-xl transition"
                            >
                                <FiX size={20} />
                            </button>
                        </div>

                        {/* Product Header Summary */}
                        <div className="p-4 bg-slate-50 border-b flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-white border border-gray-200 overflow-hidden flex-shrink-0 flex items-center justify-center">
                                {stockProduct.image_url ? (
                                    <img src={stockProduct.image_url} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <FiImage className="text-gray-400 text-lg" />
                                )}
                            </div>
                            <div className="min-w-0 flex-1">
                                <h4 className="text-sm font-bold text-gray-900 truncate">{stockProduct.name}</h4>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <span className="text-xs text-gray-500 font-medium">Stock actual:</span>
                                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                                        {stockProduct.stock !== null && stockProduct.stock !== undefined ? `${stockProduct.stock} unidades` : 'Ilimitado (0)'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSaveStockAdjust} className="p-6 space-y-5">
                            {/* Movement Type Tabs */}
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                                    Tipo de Operación
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setStockType('restock');
                                            setStockRef('Reabastecimiento de Proveedor');
                                        }}
                                        className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition ${
                                            stockType === 'restock'
                                                ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-xs'
                                                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                                        }`}
                                    >
                                        <FiTrendingUp className={`text-base ${stockType === 'restock' ? 'text-emerald-600' : 'text-gray-400'}`} />
                                        <span>+ Reabastecer</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setStockType('external_sale');
                                            setStockRef('Venta Externa (Fuera de Catálogo)');
                                        }}
                                        className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition ${
                                            stockType === 'external_sale'
                                                ? 'bg-amber-50 border-amber-500 text-amber-800 shadow-xs'
                                                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                                        }`}
                                    >
                                        <FiTrendingDown className={`text-base ${stockType === 'external_sale' ? 'text-amber-600' : 'text-gray-400'}`} />
                                        <span>- Venta Externa</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setStockType('adjustment');
                                            setStockRef('Corrección / Conteo Físico');
                                        }}
                                        className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition ${
                                            stockType === 'adjustment'
                                                ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-xs'
                                                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                                        }`}
                                    >
                                        <FiRefreshCw className={`text-base ${stockType === 'adjustment' ? 'text-blue-600' : 'text-gray-400'}`} />
                                        <span>= Ajuste Exacto</span>
                                    </button>
                                </div>
                            </div>

                            {/* Quantity Input */}
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                    {stockType === 'restock' ? 'Cantidad a Entrar (+)' : stockType === 'external_sale' ? 'Cantidad a Restar (-)' : 'Nuevo Stock Total (=)'} *
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    required
                                    placeholder={stockType === 'adjustment' ? 'Ej: 60' : 'Ej: 40'}
                                    value={stockQty}
                                    onChange={(e) => setStockQty(e.target.value)}
                                    className="w-full text-lg font-bold p-3 border border-gray-300 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                />
                            </div>

                            {/* Live Calculation Preview */}
                            {stockQty !== '' && !isNaN(parseInt(stockQty)) && (
                                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 text-xs">
                                    <div className="font-bold text-gray-700 mb-1 flex items-center justify-between">
                                        <span>Previsualización del Cálculo:</span>
                                        <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md bg-blue-200 text-blue-900">
                                            {stockType === 'restock' ? 'Entrada' : stockType === 'external_sale' ? 'Salida' : 'Fijación'}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-gray-600 font-medium">
                                        <span>Stock actual: <strong className="text-gray-900">{parseInt(stockProduct.stock || 0)} uds</strong></span>
                                        <span>
                                            {stockType === 'restock' && `+ ${parseInt(stockQty)} uds`}
                                            {stockType === 'external_sale' && `- ${parseInt(stockQty)} uds`}
                                            {stockType === 'adjustment' && `→ nuevo valor`}
                                        </span>
                                        <span className="font-bold text-blue-700">
                                            Nuevo stock: {
                                                stockType === 'restock' 
                                                    ? parseInt(stockProduct.stock || 0) + parseInt(stockQty)
                                                    : stockType === 'external_sale'
                                                    ? Math.max(0, parseInt(stockProduct.stock || 0) - parseInt(stockQty))
                                                    : Math.max(0, parseInt(stockQty))
                                            } uds
                                        </span>
                                    </div>
                                </div>
                            )}

                            {/* Reference / Reason */}
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                    Referencia o Motivo
                                </label>
                                <input
                                    type="text"
                                    value={stockRef}
                                    onChange={(e) => setStockRef(e.target.value)}
                                    placeholder="Ej: Venta presencial, Factura #104, WhatsApp..."
                                    className="w-full p-2.5 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white text-xs font-medium text-gray-800"
                                />
                            </div>

                            {/* Notes */}
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                    Notas adicionales (Opcional)
                                </label>
                                <textarea
                                    rows="2"
                                    value={stockNotes}
                                    onChange={(e) => setStockNotes(e.target.value)}
                                    placeholder="Detalles sobre el cliente, lote o causa del movimiento..."
                                    className="w-full p-2.5 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white text-xs text-gray-700 resize-none"
                                />
                            </div>

                            {/* Modal Footer */}
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setStockModalOpen(false)}
                                    className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingStock || stockQty === ''}
                                    className="px-6 py-2.5 bg-primary hover:bg-primary/90 text-white text-xs font-bold rounded-xl shadow-md transition disabled:opacity-50 flex items-center gap-2"
                                >
                                    {savingStock ? 'Guardando...' : 'Aplicar Ajuste de Stock'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ======================================================== */}
            {/* MODAL 4: HISTORIAL DE MOVIMIENTOS / KARDEX              */}
            {/* ======================================================== */}
            {historyModalOpen && (
                <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] shadow-2xl flex flex-col overflow-hidden animate-fadeIn">
                        {/* Header */}
                        <div className="p-5 bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-white/10 rounded-2xl">
                                    <FiClock className="text-xl text-blue-300" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-base">Kardex / Historial de Movimientos de Stock</h3>
                                    <p className="text-xs text-slate-300">
                                        {historyProduct ? `Mostrando movimientos para: ${historyProduct.name}` : 'Auditoría completa de movimientos de inventario'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={handleExportExcel}
                                    title="Exportar todo el historial en Excel"
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
                                >
                                    <FiDownload size={13} /> Excel
                                </button>
                                <button 
                                    onClick={() => setHistoryModalOpen(false)}
                                    className="text-slate-400 hover:text-white p-2 rounded-xl transition"
                                >
                                    <FiX size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Movements Content */}
                        <div className="p-6 overflow-y-auto flex-1">
                            {loadingMovements ? (
                                <div className="text-center py-16 text-gray-500 font-medium">
                                    <FiClock className="animate-spin text-3xl mx-auto mb-2 text-primary" />
                                    Cargando registros de movimientos...
                                </div>
                            ) : movements.length === 0 ? (
                                <div className="text-center py-16">
                                    <div className="w-16 h-16 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <FiClock size={28} />
                                    </div>
                                    <h4 className="font-bold text-gray-800 text-base">No hay movimientos registrados</h4>
                                    <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                                        Cada vez que reabastezcas existencias, registres una venta externa o ajustes stock, quedará auditado aquí con fecha y hora.
                                    </p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-gray-50 text-gray-600 text-[11px] uppercase tracking-wider font-semibold border-b">
                                                <th className="p-3">Fecha y Hora</th>
                                                <th className="p-3">Producto</th>
                                                <th className="p-3">Tipo Movimiento</th>
                                                <th className="p-3 text-center">Variación</th>
                                                <th className="p-3 text-center">Stock Antes a Después</th>
                                                <th className="p-3">Referencia y Notas</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 text-xs">
                                            {movements.map((m) => {
                                                const isPositive = m.quantity > 0 || m.type === 'restock' || m.type === 'purchase' || m.type === 'return';
                                                const isNegative = m.quantity < 0 || m.type === 'external_sale' || m.type === 'sale' || m.type === 'damage';

                                                return (
                                                    <tr key={m.id} className="hover:bg-gray-50/70 transition">
                                                        <td className="p-3 text-gray-600 font-medium whitespace-nowrap">
                                                            {m.created_at ? new Date(m.created_at).toLocaleString('es-NI', { dateStyle: 'short', timeStyle: 'short' }) : '-'}
                                                        </td>
                                                        <td className="p-3 font-semibold text-gray-900 max-w-[180px] truncate">
                                                            {m.product_name || `Producto #${m.product_id}`}
                                                        </td>
                                                        <td className="p-3">
                                                            <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                                                                m.type === 'restock' || m.type === 'purchase'
                                                                    ? 'bg-emerald-100 text-emerald-800'
                                                                    : m.type === 'external_sale' || m.type === 'sale'
                                                                    ? 'bg-amber-100 text-amber-800'
                                                                    : m.type === 'damage'
                                                                    ? 'bg-red-100 text-red-800'
                                                                    : 'bg-blue-100 text-blue-800'
                                                            }`}>
                                                                {isPositive && <FiArrowUpRight size={12} />}
                                                                {isNegative && <FiArrowDownRight size={12} />}
                                                                {m.type === 'restock' ? 'Reabastecimiento (+)'
                                                                    : m.type === 'external_sale' ? 'Venta Externa (-)'
                                                                    : m.type === 'sale' ? 'Venta Catálogo (-)'
                                                                    : m.type === 'adjustment' ? 'Ajuste Físico (=)'
                                                                    : m.type === 'damage' ? 'Merma / Daño (-)'
                                                                    : m.type}
                                                            </span>
                                                        </td>
                                                        <td className="p-3 text-center font-bold">
                                                            <span className={isPositive ? 'text-emerald-600' : isNegative ? 'text-amber-600' : 'text-blue-600'}>
                                                                {m.quantity > 0 ? `+${m.quantity}` : `${m.quantity}`} uds
                                                            </span>
                                                        </td>
                                                        <td className="p-3 text-center text-gray-700 font-medium">
                                                            <span className="text-gray-400">{m.previous_stock ?? '-'}</span>
                                                            <span className="mx-1.5 text-gray-400 font-bold">→</span>
                                                            <strong className="text-gray-900">{m.new_stock ?? '-'} uds</strong>
                                                        </td>
                                                        <td className="p-3">
                                                            <div className="font-semibold text-gray-800">{m.reference || 'Manual'}</div>
                                                            {m.notes && <div className="text-[11px] text-gray-500 italic mt-0.5">{m.notes}</div>}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="p-4 border-t bg-gray-50 flex justify-between items-center">
                            <span className="text-xs text-gray-500 font-medium">
                                Total registros: {movements.length}
                            </span>
                            <button 
                                type="button" 
                                onClick={() => setHistoryModalOpen(false)} 
                                className="px-5 py-2 bg-gray-800 hover:bg-gray-900 text-white rounded-xl text-xs font-semibold transition"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductManager;
