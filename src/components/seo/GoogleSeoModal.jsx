import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../services/api';
import { uploadImageToFirebase } from '../../utils/uploadImage';
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';

export default function GoogleSeoModal({ isOpen, onClose, catalogId, catalogData }) {
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [requesting, setRequesting] = useState(false);
    const [seoData, setSeoData] = useState(null);
    const [viewMode, setViewMode] = useState('mobile'); // 'mobile' | 'desktop'

    // Form fields
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [keywords, setKeywords] = useState('');
    const [imagePreview, setImagePreview] = useState('');
    const [imageFile, setImageFile] = useState(null);

    useEffect(() => {
        if (isOpen && catalogId) {
            fetchSeoData();
        }
    }, [isOpen, catalogId]);

    const fetchSeoData = async () => {
        setLoading(true);
        try {
            const resp = await apiFetch(`catalogs/${catalogId}/seo`);
            if (resp.success) {
                const data = resp.data;
                setSeoData(data);
                setTitle(data.seo_title || catalogData?.name || catalogData?.title || '');
                setDescription(data.seo_description || catalogData?.description || '');
                setKeywords(data.seo_keywords || '');
                setImagePreview(data.seo_image_url || data.cover_image_url || catalogData?.coverImageUrl || catalogData?.cover_image_url || '');
            }
        } catch (error) {
            console.error("Error al cargar SEO:", error);
            // Fallback con datos locales si la llamada falla
            setTitle(catalogData?.name || catalogData?.title || '');
            setDescription(catalogData?.description || '');
            setImagePreview(catalogData?.coverImageUrl || catalogData?.cover_image_url || '');
            setSeoData({
                canonical_url: catalogData?.custom_domain 
                    ? `https://${catalogData.custom_domain}` 
                    : `https://${catalogData?.subdomain || 'catalogo'}.nicaspotni.com`,
                is_custom_domain_active: Boolean(catalogData?.custom_domain),
                seo_status: 'not_requested',
                estimated_days: '2 a 5 días hábiles'
            });
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = async (showSuccessToast = true) => {
        setSaving(true);
        try {
            let finalImageUrl = imagePreview;
            if (imageFile) {
                finalImageUrl = await uploadImageToFirebase(imageFile, 'seo');
            }

            const payload = {
                seo_title: title.trim(),
                seo_description: description.trim(),
                seo_keywords: keywords.trim(),
                seo_image_url: finalImageUrl
            };

            const resp = await apiFetch(`catalogs/${catalogId}/seo`, {
                method: 'PUT',
                body: JSON.stringify(payload)
            });

            if (resp.success) {
                if (showSuccessToast) toast.success("Configuración SEO guardada correctamente.");
                setSeoData(prev => ({ ...prev, ...payload }));
                return finalImageUrl;
            }
        } catch (error) {
            console.error("Error guardando SEO:", error);
            toast.error("Error al guardar la configuración SEO.");
            throw error;
        } finally {
            setSaving(false);
        }
    };

    const handleRequestIndexing = async () => {
        if (!title.trim()) {
            Swal.fire("Atención", "El título para Google es requerido.", "warning");
            return;
        }
        if (!description.trim()) {
            Swal.fire("Atención", "La descripción para Google es requerida.", "warning");
            return;
        }

        const confirm = await Swal.fire({
            title: '¿Enviar Solicitud a Google?',
            html: `
                <div style="text-align: left; font-size: 14px;">
                    <p>Se enviará una orden de indexación a los motores de búsqueda de Google con tu información y sitemap actualizado.</p>
                    <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; padding: 12px; border-radius: 8px; margin: 12px 0;">
                        <p style="color: #166534; font-weight: bold; margin-bottom: 4px;">Tiempo estimado de Google:</p>
                        <p style="color: #15803d; margin: 0;">El rastreador de Google (Googlebot) tarda usualmente entre <b>2 a 5 días hábiles</b> en revisar e indexar tu catálogo en los resultados públicos.</p>
                    </div>
                    <p style="font-size: 13px; color: #6b7280;"><b>URL a indexar:</b> ${seoData?.canonical_url}</p>
                </div>
            `,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#2563eb',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Sí, enviar a Google ahora',
            cancelButtonText: 'Cancelar'
        });

        if (!confirm.isConfirmed) return;

        setRequesting(true);
        try {
            let finalImageUrl = imagePreview;
            if (imageFile) {
                finalImageUrl = await uploadImageToFirebase(imageFile, 'seo');
            }

            const payload = {
                seo_title: title.trim(),
                seo_description: description.trim(),
                seo_keywords: keywords.trim(),
                seo_image_url: finalImageUrl
            };

            const resp = await apiFetch(`catalogs/${catalogId}/seo/request-indexing`, {
                method: 'POST',
                body: JSON.stringify(payload)
            });

            if (resp.success) {
                setSeoData(prev => ({
                    ...prev,
                    ...payload,
                    seo_status: 'pending',
                    seo_requested_at: new Date().toISOString()
                }));

                Swal.fire({
                    title: '!Solicitud Enviada con Exito!',
                    html: `
                        <div style="text-align: left; font-size: 14px;">
                            <p style="margin-bottom: 12px;">Tu catálogo ha sido enviado a la cola de indexación de Google.</p>
                            <div style="background-color: #eff6ff; border: 1px solid #bfdbfe; padding: 14px; border-radius: 10px;">
                                <p style="font-weight: bold; color: #1e40af; margin-bottom: 6px;">Proximos Pasos:</p>
                                <ul style="padding-left: 18px; margin: 0; color: #1e3a8a; line-height: 1.5;">
                                    <li>Googlebot procesará tu sitemap XML en un lapso de <b>2 a 5 días hábiles</b>.</li>
                                    <li>Podrás consultar el estado de indexación en esta misma sección en cualquier momento.</li>
                                </ul>
                            </div>
                        </div>
                    `,
                    icon: 'success',
                    confirmButtonColor: '#2563eb',
                    confirmButtonText: 'Entendido'
                });
            }
        } catch (error) {
            console.error("Error solicitando indexación:", error);
            Swal.fire("Error", "No se pudo enviar la solicitud a Google. Intenta nuevamente.", "error");
        } finally {
            setRequesting(false);
        }
    };

    const isPending = seoData?.seo_status === 'pending';
    const isIndexed = seoData?.seo_status === 'indexed';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
            <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-[28px] shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden my-auto">
                
                {/* Header */}
                <div className="px-6 sm:px-8 py-5 border-b border-outline-variant/20 flex items-center justify-between bg-surface-container-low/40">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-white shadow-sm border border-gray-100 flex items-center justify-center">
                            {/* Colorful Google 'G' icon */}
                            <svg className="w-6 h-6" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                            </svg>
                        </div>
                        <div>
                            <h2 className="text-headline-sm font-bold text-on-surface flex items-center gap-2">
                                Aparecer en Google
                                <span className="bg-primary/10 text-primary text-label-sm font-bold px-2.5 py-0.5 rounded-full">
                                    SEO & Indexación
                                </span>
                            </h2>
                            <p className="text-body-sm text-on-surface-variant">
                                Configura cómo encontrarán tus clientes este catálogo en los resultados de Google.
                            </p>
                        </div>
                    </div>
                    <button 
                        onClick={onClose}
                        className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high transition-colors"
                    >
                        <span className="material-symbols-outlined text-[24px]">close</span>
                    </button>
                </div>

                {/* Body Content */}
                <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1 custom-scrollbar">
                    
                    {loading ? (
                        <div className="py-16 text-center text-on-surface-variant flex flex-col items-center">
                            <span className="material-symbols-outlined text-[48px] animate-spin text-primary mb-3">sync</span>
                            <p className="text-label-md font-bold">Cargando datos de SEO...</p>
                        </div>
                    ) : (
                        <>
                            {/* Banner de Dominio y URL Canónica */}
                            <div className={`p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                                seoData?.is_custom_domain_active 
                                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-200' 
                                    : 'bg-primary/10 border-primary/20 text-on-surface'
                            }`}>
                                <div className="flex items-start gap-3">
                                    <span className={`material-symbols-outlined text-[24px] shrink-0 mt-0.5 ${seoData?.is_custom_domain_active ? 'text-emerald-600 dark:text-emerald-400' : 'text-primary'}`}>
                                        {seoData?.is_custom_domain_active ? 'domain_verification' : 'link'}
                                    </span>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-label-md font-bold">
                                                {seoData?.is_custom_domain_active ? 'Dominio Personalizado Indexado' : 'Subdominio NicaSpot Indexado'}
                                            </span>
                                            {seoData?.is_custom_domain_active && (
                                                <span className="bg-emerald-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                                                    Prioridad Principal
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-body-sm opacity-90 mt-0.5">
                                            {seoData?.is_custom_domain_active
                                                ? 'Al tener un dominio personalizado, Google indexará únicamente esta URL para evitar contenido duplicado.'
                                                : 'Tu catálogo se indexa bajo tu subdominio. Si más adelante agregas un dominio personalizado, la indexación se migrará automáticamente.'}
                                        </p>
                                        <a 
                                            href={seoData?.canonical_url} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 font-mono text-xs font-bold text-primary hover:underline mt-1.5"
                                        >
                                            {seoData?.canonical_url}
                                            <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                                        </a>
                                    </div>
                                </div>
                            </div>

                            {/* Timeline / Estado de Indexación */}
                            <div className="bg-surface-container-low/50 rounded-2xl p-5 border border-outline-variant/30">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                                    <div>
                                        <h3 className="text-label-lg font-bold text-on-surface flex items-center gap-2">
                                            <span className="material-symbols-outlined text-primary text-[20px]">manage_search</span>
                                            Estado de la Solicitud en Google
                                        </h3>
                                        <p className="text-body-xs text-on-surface-variant mt-0.5">
                                            Rastreo y aprobación por parte del algoritmo de Google.
                                        </p>
                                    </div>

                                    {/* Status Pill */}
                                    {isPending && (
                                        <div className="inline-flex items-center gap-2 bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 px-3.5 py-1.5 rounded-full text-label-sm font-bold">
                                            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                                            En Proceso por Google (2 a 5 días)
                                        </div>
                                    )}
                                    {isIndexed && (
                                        <div className="inline-flex items-center gap-2 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 px-3.5 py-1.5 rounded-full text-label-sm font-bold">
                                            <span className="material-symbols-outlined text-[16px] text-emerald-600">check_circle</span>
                                            Indexado y Visible en Google
                                        </div>
                                    )}
                                    {!isPending && !isIndexed && (
                                        <div className="inline-flex items-center gap-2 bg-surface-container-high text-on-surface-variant px-3.5 py-1.5 rounded-full text-label-sm font-bold">
                                            <span className="material-symbols-outlined text-[16px]">info</span>
                                            No solicitada aún
                                        </div>
                                    )}
                                </div>

                                {/* Progress Steps */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                                    <div className={`p-3 rounded-xl border flex items-center gap-3 ${
                                        isPending || isIndexed 
                                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-200' 
                                            : 'bg-surface-container-lowest border-outline-variant/30 text-on-surface-variant'
                                    }`}>
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                                            isPending || isIndexed ? 'bg-emerald-600 text-white' : 'bg-surface-container-high text-on-surface-variant'
                                        }`}>
                                            {isPending || isIndexed ? '✓' : '1'}
                                        </div>
                                        <div className="text-xs">
                                            <p className="font-bold">1. Solicitud Enviada</p>
                                            <p className="opacity-80">
                                                {seoData?.seo_requested_at 
                                                    ? new Date(seoData.seo_requested_at).toLocaleDateString() 
                                                    : 'Pendiente'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className={`p-3 rounded-xl border flex items-center gap-3 ${
                                        isIndexed 
                                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-200' 
                                            : isPending 
                                                ? 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200' 
                                                : 'bg-surface-container-lowest border-outline-variant/30 text-on-surface-variant'
                                    }`}>
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                                            isIndexed ? 'bg-emerald-600 text-white' : isPending ? 'bg-amber-500 text-white' : 'bg-surface-container-high text-on-surface-variant'
                                        }`}>
                                            {isIndexed ? '✓' : '2'}
                                        </div>
                                        <div className="text-xs">
                                            <p className="font-bold">2. Rastreo de Google</p>
                                            <p className="opacity-80">Estimado: 2 a 5 días hábiles</p>
                                        </div>
                                    </div>

                                    <div className={`p-3 rounded-xl border flex items-center gap-3 ${
                                        isIndexed 
                                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-200' 
                                            : 'bg-surface-container-lowest border-outline-variant/30 text-on-surface-variant'
                                    }`}>
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                                            isIndexed ? 'bg-emerald-600 text-white' : 'bg-surface-container-high text-on-surface-variant'
                                        }`}>
                                            {isIndexed ? '✓' : '3'}
                                        </div>
                                        <div className="text-xs">
                                            <p className="font-bold">3. Catálogo en Google</p>
                                            <p className="opacity-80">{isIndexed ? 'Completado' : 'Pendiente'}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Google SERP Live Preview */}
                            <div>
                                <div className="flex justify-between items-center mb-2.5">
                                    <label className="text-label-md font-bold text-on-surface flex items-center gap-2">
                                        <span className="material-symbols-outlined text-[18px] text-primary">visibility</span>
                                        Vista Previa en Google Search (SERP)
                                    </label>
                                    <div className="flex items-center bg-surface-container-high rounded-full p-0.5 text-xs font-bold">
                                        <button 
                                            type="button"
                                            onClick={() => setViewMode('mobile')}
                                            className={`px-3 py-1 rounded-full transition-colors flex items-center gap-1 ${viewMode === 'mobile' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
                                        >
                                            <span className="material-symbols-outlined text-[14px]">smartphone</span>
                                            Móvil
                                        </button>
                                        <button 
                                            type="button"
                                            onClick={() => setViewMode('desktop')}
                                            className={`px-3 py-1 rounded-full transition-colors flex items-center gap-1 ${viewMode === 'desktop' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
                                        >
                                            <span className="material-symbols-outlined text-[14px]">laptop</span>
                                            Escritorio
                                        </button>
                                    </div>
                                </div>

                                {/* Simulated Google Search Result Card */}
                                <div className={`bg-white text-gray-900 border border-gray-200 rounded-2xl p-5 shadow-sm font-sans ${viewMode === 'mobile' ? 'max-w-md' : 'w-full'}`}>
                                    {/* Google Result Header: Favicon + Domain Breadcrumb */}
                                    <div className="flex items-center gap-2 mb-1.5">
                                        {seoData?.logo_url ? (
                                            <img src={seoData.logo_url} alt="Logo" className="w-6 h-6 rounded-full object-cover border border-gray-200" />
                                        ) : (
                                            <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
                                                {(title || 'N').charAt(0).toUpperCase()}
                                            </div>
                                        )}
                                        <div className="flex flex-col text-[12px] leading-tight">
                                            <span className="font-medium text-gray-900 line-clamp-1">{title || 'Mi Catálogo NicaSpot'}</span>
                                            <span className="text-gray-500 text-[11px] truncate">{seoData?.canonical_url}</span>
                                        </div>
                                    </div>

                                    {/* Google Result Title */}
                                    <h4 className="text-[#1a0dab] hover:underline text-[18px] sm:text-[20px] font-normal leading-snug cursor-pointer line-clamp-2 mb-1">
                                        {title || 'Título del Catálogo - Comprar en Línea'}
                                    </h4>

                                    {/* Google Result Snippet + Image */}
                                    <div className="flex items-start gap-4">
                                        <p className="text-[#4d5156] text-[13px] sm:text-[14px] leading-relaxed line-clamp-3 flex-1">
                                            {description || 'Explora nuestro catálogo digital con una amplia selección de productos exclusivos, precios actualizados y pedidos directos por WhatsApp.'}
                                        </p>
                                        {imagePreview && (
                                            <img 
                                                src={imagePreview} 
                                                alt="Thumb" 
                                                className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg object-cover shrink-0 border border-gray-100 shadow-sm"
                                            />
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Configuration Form */}
                            <div className="space-y-4 pt-2">
                                <h3 className="text-label-lg font-bold text-on-surface">Personalizar Información de Búsqueda</h3>

                                {/* SEO Title */}
                                <div>
                                    <div className="flex justify-between items-center mb-1.5">
                                        <label className="text-label-md font-bold text-on-surface">
                                            Título para Google (SEO Title)
                                        </label>
                                        <span className={`text-xs font-mono ${title.length > 60 ? 'text-amber-600 font-bold' : 'text-on-surface-variant'}`}>
                                            {title.length}/60 caracteres recomendados
                                        </span>
                                    </div>
                                    <input 
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder="Ej: Calzados Elegantes Nicaragua | Tienda Oficial"
                                        className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-body-md text-on-surface focus:outline-none focus:border-primary transition-colors"
                                    />
                                    <p className="text-body-xs text-on-surface-variant mt-1">
                                        Se pre-rellena con el nombre de tu catálogo. Es el texto principal que los usuarios leen en Google.
                                    </p>
                                </div>

                                {/* SEO Description */}
                                <div>
                                    <div className="flex justify-between items-center mb-1.5">
                                        <label className="text-label-md font-bold text-on-surface">
                                            Descripción para Google (Meta Description)
                                        </label>
                                        <span className={`text-xs font-mono ${description.length > 160 ? 'text-amber-600 font-bold' : 'text-on-surface-variant'}`}>
                                            {description.length}/160 caracteres recomendados
                                        </span>
                                    </div>
                                    <textarea 
                                        rows={3}
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder="Ej: Descubre las mejores ofertas en calzado formal e informal en Nicaragua. Envíos a todo el país y pago contra entrega."
                                        className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-body-md text-on-surface focus:outline-none focus:border-primary transition-colors resize-none"
                                    />
                                    <p className="text-body-xs text-on-surface-variant mt-1">
                                        Se pre-rellena con la descripción del catálogo. Resume brevemente lo que ofreces para atraer clics.
                                    </p>
                                </div>

                                {/* SEO Keywords */}
                                <div>
                                    <label className="block text-label-md font-bold text-on-surface mb-1.5">
                                        Palabras Clave (Separadas por comas)
                                    </label>
                                    <input 
                                        type="text"
                                        value={keywords}
                                        onChange={(e) => setKeywords(e.target.value)}
                                        placeholder="calzados, tienda online, managua, compras, envios"
                                        className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-body-md text-on-surface focus:outline-none focus:border-primary transition-colors"
                                    />
                                </div>

                                {/* SEO Image / Open Graph Image */}
                                <div>
                                    <label className="block text-label-md font-bold text-on-surface mb-1.5">
                                        Imagen Destacada para Google y Redes Sociales (OG Image)
                                    </label>
                                    <div className="flex items-center gap-4">
                                        {imagePreview ? (
                                            <div className="relative w-28 h-20 rounded-xl overflow-hidden border border-outline-variant/40 shadow-sm shrink-0">
                                                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                            </div>
                                        ) : (
                                            <div className="w-28 h-20 rounded-xl bg-surface-container-high flex items-center justify-center text-on-surface-variant shrink-0">
                                                <span className="material-symbols-outlined text-[32px]">image</span>
                                            </div>
                                        )}
                                        <div>
                                            <label className="cursor-pointer bg-surface-container-high hover:bg-surface-container-highest text-on-surface px-4 py-2 rounded-xl text-label-sm font-bold inline-flex items-center gap-2 transition-colors">
                                                <span className="material-symbols-outlined text-[18px]">photo_camera</span>
                                                Cambiar Imagen SEO
                                                <input 
                                                    type="file" 
                                                    accept="image/*" 
                                                    onChange={handleImageChange}
                                                    className="hidden" 
                                                />
                                            </label>
                                            <p className="text-body-xs text-on-surface-variant mt-1.5">
                                                Por defecto se utiliza la foto de portada del catálogo.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Sitemap Link info */}
                                <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant/20 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <span className="material-symbols-outlined text-primary text-[24px]">account_tree</span>
                                        <div>
                                            <p className="text-label-sm font-bold text-on-surface">Sitemap XML Generado Automáticamente</p>
                                            <p className="text-body-xs text-on-surface-variant">Listo para Google Search Console con todos tus productos.</p>
                                        </div>
                                    </div>
                                    <a 
                                        href={`https://nicaspotni.com/api/public/catalogs/${catalogId}/sitemap.xml`}
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
                                    >
                                        Ver Sitemap
                                        <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                                    </a>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="px-6 sm:px-8 py-4 border-t border-outline-variant/20 bg-surface-container-low/40 flex flex-col-reverse sm:flex-row justify-between items-center gap-3">
                    <button 
                        type="button"
                        onClick={onClose}
                        className="w-full sm:w-auto px-5 py-2.5 rounded-full font-label-md font-bold text-on-surface-variant hover:bg-surface-container-high transition-colors text-center"
                    >
                        Cerrar
                    </button>

                    <div className="w-full sm:w-auto flex flex-col sm:flex-row items-center gap-2.5">
                        <button 
                            type="button"
                            onClick={() => handleSave(true)}
                            disabled={saving || requesting}
                            className="w-full sm:w-auto px-5 py-2.5 rounded-full font-label-md font-bold bg-surface-container-high hover:bg-surface-container-highest text-on-surface transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {saving && <span className="material-symbols-outlined text-[18px] animate-spin">sync</span>}
                            Guardar Cambios
                        </button>

                        <button 
                            type="button"
                            onClick={handleRequestIndexing}
                            disabled={saving || requesting}
                            className="w-full sm:w-auto px-6 py-2.5 rounded-full font-label-md font-bold bg-primary hover:bg-primary/90 text-on-primary shadow-md hover:scale-[1.02] transition-transform disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {requesting ? (
                                <>
                                    <span className="material-symbols-outlined text-[18px] animate-spin">sync</span>
                                    Enviando a Google...
                                </>
                            ) : (
                                <>
                                    <span className="material-symbols-outlined text-[20px]">rocket_launch</span>
                                    {isPending ? 'Reenviar Solicitud a Google' : 'Enviar Solicitud a Google'}
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
