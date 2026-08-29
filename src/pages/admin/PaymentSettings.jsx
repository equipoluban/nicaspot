import React, { useState, useEffect } from 'react';
import { 
    FiSave, 
    FiCreditCard, 
    FiLock, 
    FiAlertCircle, 
    FiCopy, 
    FiCheck, 
    FiExternalLink, 
    FiLayers, 
    FiActivity, 
    FiHelpCircle 
} from 'react-icons/fi';
import { apiFetch } from '../../services/api';
import { toast } from 'react-toastify';

export default function PaymentSettings() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [copiedWebhook, setCopiedWebhook] = useState(false);
    const [showGuide, setShowGuide] = useState(false);

    const [settings, setSettings] = useState({
        paypal_client_id: '',
        paypal_secret_key: '',
        paypal_mode: 'sandbox',
        paypal_plan_pro_monthly: '',
        paypal_plan_pro_annual: '',
        paypal_plan_enterprise_monthly: '',
        paypal_plan_enterprise_annual: '',
        invoice_issuer_name: '',
        invoice_issuer_ruc: '',
        invoice_issuer_email: '',
        invoice_issuer_web: '',
        invoice_support_email: ''
    });

    const webhookUrl = `${window.location.origin.replace(/\/$/, '')}/api/paypal/webhook`;

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        setLoading(true);
        try {
            const res = await apiFetch('superadmin/payment-settings');
            if (res.success && res.data) {
                setSettings({
                    paypal_client_id: res.data.paypal_client_id || '',
                    paypal_secret_key: res.data.paypal_secret_key_masked || '',
                    paypal_mode: res.data.paypal_mode || 'sandbox',
                    paypal_plan_pro_monthly: res.data.paypal_plan_pro_monthly || '',
                    paypal_plan_pro_annual: res.data.paypal_plan_pro_annual || '',
                    paypal_plan_enterprise_monthly: res.data.paypal_plan_enterprise_monthly || '',
                    paypal_plan_enterprise_annual: res.data.paypal_plan_enterprise_annual || '',
                    invoice_issuer_name: res.data.invoice_issuer_name || '',
                    invoice_issuer_ruc: res.data.invoice_issuer_ruc || '',
                    invoice_issuer_email: res.data.invoice_issuer_email || '',
                    invoice_issuer_web: res.data.invoice_issuer_web || '',
                    invoice_support_email: res.data.invoice_support_email || ''
                });
            }
        } catch (error) {
            console.error(error);
            toast.error("Error al cargar las configuraciones de pago.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setSettings({ ...settings, [e.target.name]: e.target.value });
    };

    const handleCopyWebhook = () => {
        navigator.clipboard.writeText(webhookUrl);
        setCopiedWebhook(true);
        toast.info("URL del Webhook copiada al portapapeles");
        setTimeout(() => setCopiedWebhook(false), 3000);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                paypal_client_id: settings.paypal_client_id || '',
                paypal_mode: settings.paypal_mode || 'sandbox',
                paypal_plan_pro_monthly: settings.paypal_plan_pro_monthly || '',
                paypal_plan_pro_annual: settings.paypal_plan_pro_annual || '',
                paypal_plan_enterprise_monthly: settings.paypal_plan_enterprise_monthly || '',
                paypal_plan_enterprise_annual: settings.paypal_plan_enterprise_annual || '',
                invoice_issuer_name: settings.invoice_issuer_name || '',
                invoice_issuer_ruc: settings.invoice_issuer_ruc || '',
                invoice_issuer_email: settings.invoice_issuer_email || '',
                invoice_issuer_web: settings.invoice_issuer_web || '',
                invoice_support_email: settings.invoice_support_email || ''
            };

            // Si el secret key no está enmascarado (es nuevo), lo enviamos
            if (settings.paypal_secret_key && !settings.paypal_secret_key.startsWith('********')) {
                payload.paypal_secret_key = settings.paypal_secret_key.trim();
            }

            const res = await apiFetch('superadmin/payment-settings', {
                method: 'POST',
                body: payload
            });

            if (res && res.success) {
                toast.success(res.message || "Configuraciones guardadas exitosamente");
                loadSettings();
            } else {
                toast.error(res?.message || "Error al guardar configuraciones");
            }
        } catch (error) {
            console.error(error);
            toast.error(error.message || "Error de conexión al guardar.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="p-6 md:p-10 max-w-5xl mx-auto w-full animate-fadeIn space-y-8">
            {/* Encabezado */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-outline-variant/30 pb-6">
                <div>
                    <h1 className="text-3xl font-extrabold text-on-surface flex items-center gap-3">
                        <div className="p-2.5 bg-primary/10 rounded-2xl text-primary flex items-center justify-center">
                            <FiCreditCard size={28} />
                        </div>
                        Pasarelas y Métodos de Pago
                    </h1>
                    <p className="text-on-surface-variant mt-2 text-base max-w-2xl">
                        Gestiona las credenciales de API y los <strong>Plan IDs de Suscripción Recurrente</strong> de PayPal.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setShowGuide(!showGuide)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-primary/30 text-primary hover:bg-primary/10 font-bold text-sm transition-colors self-start md:self-auto"
                >
                    <FiHelpCircle size={18} />
                    {showGuide ? "Ocultar Guía de Integración" : "Ver Guía de Creación de Planes"}
                </button>
            </div>

            {/* Guía Interactiva Desplegable */}
            {showGuide && (
                <div className="bg-surface-container-low border border-primary/20 rounded-[28px] p-6 md:p-8 space-y-4 animate-fadeIn">
                    <div className="flex items-center gap-3 text-primary font-bold text-lg">
                        <FiLayers size={22} />
                        <h3>¿Cómo crear tus Planes de Suscripción en PayPal?</h3>
                    </div>
                    <p className="text-body-md text-on-surface-variant">
                        Sigue estos 4 pasos en el portal de desarrolladores o en tu panel de PayPal Business para obtener los <strong>Plan IDs</strong>:
                    </p>
                    <ol className="list-decimal list-inside space-y-3 text-sm text-on-surface-variant font-medium ml-2">
                        <li>
                            Inicia sesión en <a href="https://developer.paypal.com/dashboard/applications" target="_blank" rel="noreferrer" className="text-primary font-bold underline inline-flex items-center gap-1">PayPal Developer Dashboard <FiExternalLink size={12}/></a> (o en tu cuenta PayPal Business &gt; <em>Pay &amp; Get Paid &gt; Subscriptions</em>).
                        </li>
                        <li>
                            En <strong>Apps &amp; Credentials</strong>, copia tu <strong>Client ID</strong> y tu <strong>Secret Key</strong> (del entorno Sandbox o Live según corresponda).
                        </li>
                        <li>
                            En <strong>Subscriptions &gt; Plans</strong>, crea un producto (ej. <em>NicaSpot SaaS</em>) y crea los planes con los montos exactos ($9.99/mes, $99.90/año, etc.).
                        </li>
                        <li>
                            Copia el <strong>Plan ID</strong> generado (ej: <code className="bg-surface-container-highest px-2 py-0.5 rounded text-primary font-mono font-bold">P-5ML4271244454362WXNWU5NQ</code>) y pégalo en los campos correspondientes a continuación.
                        </li>
                    </ol>
                </div>
            )}

            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 text-on-surface-variant space-y-4">
                    <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                    <p>Cargando configuraciones de pasarela...</p>
                </div>
            ) : (
                <form onSubmit={handleSave} className="space-y-8">
                    {/* Tarjeta Principal de PayPal */}
                    <div className="bg-surface-container-lowest rounded-[32px] border border-outline-variant/30 shadow-xl overflow-hidden">
                        
                        {/* Header de la tarjeta */}
                        <div className="p-6 md:p-8 border-b border-outline-variant/20 bg-surface-container-low/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-[#003087]/10 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center">
                                    <span className="text-[#003087] dark:text-[#0070ba] font-black text-2xl italic tracking-tighter">
                                        Pay<span className="text-[#0079C1] dark:text-[#00a6ff]">Pal</span>
                                    </span>
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-on-surface">PayPal Subscriptions &amp; Checkout</h2>
                                    <p className="text-sm text-on-surface-variant">Suscripciones automáticas recurrentes y cobros con tarjeta</p>
                                </div>
                            </div>

                            {/* Badge de Entorno */}
                            <div className="flex items-center gap-2">
                                <span className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 border ${
                                    settings.paypal_mode === 'live' 
                                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' 
                                        : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                                }`}>
                                    <span className={`w-2 h-2 rounded-full ${settings.paypal_mode === 'live' ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse`}></span>
                                    {settings.paypal_mode === 'live' ? 'Modo Producción (Live)' : 'Modo Pruebas (Sandbox)'}
                                </span>
                            </div>
                        </div>

                        <div className="p-6 md:p-8 space-y-8">
                            
                            {/* Selector de Modo Sandbox / Live */}
                            <div className="bg-surface-container-low p-5 rounded-2xl border border-outline-variant/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-on-surface">Entorno de Ejecución</label>
                                    <p className="text-xs text-on-surface-variant mt-0.5">
                                        Utiliza <strong>Sandbox</strong> para hacer pruebas con cuentas demo de PayPal antes de activar cobros reales.
                                    </p>
                                </div>
                                <div className="inline-flex bg-surface-container-highest p-1.5 rounded-full border border-outline-variant/30 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => setSettings({ ...settings, paypal_mode: 'sandbox' })}
                                        className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                                            settings.paypal_mode === 'sandbox'
                                                ? 'bg-primary text-on-primary shadow-sm'
                                                : 'text-on-surface-variant hover:text-on-surface'
                                        }`}
                                    >
                                        Sandbox (Demo)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setSettings({ ...settings, paypal_mode: 'live' })}
                                        className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                                            settings.paypal_mode === 'live'
                                                ? 'bg-emerald-600 text-white shadow-sm'
                                                : 'text-on-surface-variant hover:text-on-surface'
                                        }`}
                                    >
                                        Live (Real)
                                    </button>
                                </div>
                            </div>

                            {/* Credenciales REST API */}
                            <div className="space-y-5">
                                <h3 className="text-title-md font-bold text-on-surface flex items-center gap-2 border-b border-outline-variant/20 pb-2">
                                    <FiLock className="text-primary" /> Credenciales REST API
                                </h3>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold text-on-surface mb-2">
                                            Client ID de PayPal
                                        </label>
                                        <input 
                                            type="text"
                                            name="paypal_client_id"
                                            value={settings.paypal_client_id}
                                            onChange={handleChange}
                                            placeholder="ej. AcXk3...Pq9"
                                            className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/40 rounded-xl text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-mono text-sm"
                                        />
                                        <p className="text-xs text-on-surface-variant mt-1.5 ml-1">
                                            Requerido para inicializar el SDK de PayPal en el modal de checkout.
                                        </p>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-on-surface mb-2 flex items-center gap-2">
                                            Secret Key <FiLock className="text-on-surface-variant" size={14} />
                                        </label>
                                        <input 
                                            type="text"
                                            name="paypal_secret_key"
                                            value={settings.paypal_secret_key}
                                            onChange={handleChange}
                                            placeholder="Ingresa la clave secreta nueva"
                                            className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/40 rounded-xl text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-mono text-sm"
                                        />
                                        <p className="text-xs text-on-surface-variant mt-1.5 ml-1">
                                            Se mantiene seguro en el servidor para validar webhooks y emitir facturas.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Plan IDs de Suscripciones */}
                            <div className="space-y-5 pt-4">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-outline-variant/20 pb-2">
                                    <h3 className="text-title-md font-bold text-on-surface flex items-center gap-2">
                                        <FiActivity className="text-primary" /> Plan IDs de Suscripciones (Billing Plans)
                                    </h3>
                                    <span className="text-xs text-primary font-bold bg-primary/10 px-3 py-1 rounded-full">
                                        PayPal Subscriptions API
                                    </span>
                                </div>

                                <p className="text-xs text-on-surface-variant">
                                    Pega aquí los IDs de los planes de facturación automática creados en PayPal (deben iniciar con <code className="font-mono font-bold text-primary">P-</code>).
                                </p>

                                <div className="grid md:grid-cols-2 gap-6">
                                    {/* Plan Pro Mensual */}
                                    <div className="p-5 bg-surface-container-low rounded-2xl border border-outline-variant/30 space-y-3">
                                        <div className="flex justify-between items-center">
                                            <span className="font-bold text-sm text-on-surface">Plan Profesional — Mensual</span>
                                            <span className="text-xs font-bold px-2 py-0.5 bg-primary/10 text-primary rounded-full">$9.99 USD / mes</span>
                                        </div>
                                        <input 
                                            type="text"
                                            name="paypal_plan_pro_monthly"
                                            value={settings.paypal_plan_pro_monthly}
                                            onChange={handleChange}
                                            placeholder="ej. P-5ML4271244454362WXNWU5NQ"
                                            className="w-full px-3.5 py-2.5 bg-surface-container-lowest border border-outline-variant/40 rounded-xl text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-mono text-sm"
                                        />
                                    </div>

                                    {/* Plan Pro Anual */}
                                    <div className="p-5 bg-surface-container-low rounded-2xl border border-outline-variant/30 space-y-3">
                                        <div className="flex justify-between items-center">
                                            <span className="font-bold text-sm text-on-surface">Plan Profesional — Anual</span>
                                            <span className="text-xs font-bold px-2 py-0.5 bg-emerald-500/10 text-emerald-600 rounded-full">$99.90 USD / año</span>
                                        </div>
                                        <input 
                                            type="text"
                                            name="paypal_plan_pro_annual"
                                            value={settings.paypal_plan_pro_annual}
                                            onChange={handleChange}
                                            placeholder="ej. P-3KJ91028347102938472938"
                                            className="w-full px-3.5 py-2.5 bg-surface-container-lowest border border-outline-variant/40 rounded-xl text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-mono text-sm"
                                        />
                                    </div>

                                    {/* Plan Enterprise Mensual */}
                                    <div className="p-5 bg-surface-container-low rounded-2xl border border-outline-variant/30 space-y-3">
                                        <div className="flex justify-between items-center">
                                            <span className="font-bold text-sm text-on-surface">Plan Empresarial — Mensual</span>
                                            <span className="text-xs font-bold px-2 py-0.5 bg-primary/10 text-primary rounded-full">$29.99 USD / mes</span>
                                        </div>
                                        <input 
                                            type="text"
                                            name="paypal_plan_enterprise_monthly"
                                            value={settings.paypal_plan_enterprise_monthly}
                                            onChange={handleChange}
                                            placeholder="ej. P-8QP12348572019384758291"
                                            className="w-full px-3.5 py-2.5 bg-surface-container-lowest border border-outline-variant/40 rounded-xl text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-mono text-sm"
                                        />
                                    </div>

                                    {/* Plan Enterprise Anual */}
                                    <div className="p-5 bg-surface-container-low rounded-2xl border border-outline-variant/30 space-y-3">
                                        <div className="flex justify-between items-center">
                                            <span className="font-bold text-sm text-on-surface">Plan Empresarial — Anual</span>
                                            <span className="text-xs font-bold px-2 py-0.5 bg-emerald-500/10 text-emerald-600 rounded-full">$299.90 USD / año</span>
                                        </div>
                                        <input 
                                            type="text"
                                            name="paypal_plan_enterprise_annual"
                                            value={settings.paypal_plan_enterprise_annual}
                                            onChange={handleChange}
                                            placeholder="ej. P-7TX56781920394857281920"
                                            className="w-full px-3.5 py-2.5 bg-surface-container-lowest border border-outline-variant/40 rounded-xl text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-mono text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Configuración de Facturas (Emisor y Políticas) */}
                            <div className="space-y-5 pt-4 border-t border-outline-variant/20">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-outline-variant/20 pb-2">
                                    <h3 className="text-title-md font-bold text-on-surface flex items-center gap-2">
                                        <FiCopy className="text-primary" /> Datos de Facturación del Emisor
                                    </h3>
                                    <span className="text-xs text-primary font-bold bg-primary/10 px-3 py-1 rounded-full">
                                        Facturas PDF
                                    </span>
                                </div>
                                <p className="text-xs text-on-surface-variant">
                                    Configura la información que se mostrará en los PDFs de las facturas enviadas a los clientes. Deja en blanco los campos que no quieras que aparezcan.
                                </p>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold text-on-surface mb-2">Nombre del Emisor / Empresa</label>
                                        <input 
                                            type="text"
                                            name="invoice_issuer_name"
                                            value={settings.invoice_issuer_name}
                                            onChange={handleChange}
                                            placeholder="ej. NicaSpot S.A. / Servicios Digitales"
                                            className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/40 rounded-xl text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-on-surface mb-2">RUC / ID Fiscal</label>
                                        <input 
                                            type="text"
                                            name="invoice_issuer_ruc"
                                            value={settings.invoice_issuer_ruc}
                                            onChange={handleChange}
                                            placeholder="ej. J0310000349821"
                                            className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/40 rounded-xl text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-on-surface mb-2">Correo de Facturación</label>
                                        <input 
                                            type="text"
                                            name="invoice_issuer_email"
                                            value={settings.invoice_issuer_email}
                                            onChange={handleChange}
                                            placeholder="ej. facturacion@nicaspot.com"
                                            className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/40 rounded-xl text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-on-surface mb-2">Sitio Web</label>
                                        <input 
                                            type="text"
                                            name="invoice_issuer_web"
                                            value={settings.invoice_issuer_web}
                                            onChange={handleChange}
                                            placeholder="ej. https://nicaspot.com"
                                            className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/40 rounded-xl text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-bold text-on-surface mb-2">Correo de Soporte Técnico (Términos en email y factura)</label>
                                        <input 
                                            type="text"
                                            name="invoice_support_email"
                                            value={settings.invoice_support_email}
                                            onChange={handleChange}
                                            placeholder="ej. soporte@nicaspot.com"
                                            className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant/40 rounded-xl text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Sección del Webhook */}
                            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 space-y-3">
                                <div className="flex items-center justify-between flex-wrap gap-2">
                                    <div className="flex items-center gap-2 text-primary font-bold text-sm">
                                        <FiAlertCircle size={18} />
                                        URL del Webhook para Renovaciones y Cancelaciones
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleCopyWebhook}
                                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary text-on-primary rounded-full text-xs font-bold hover:bg-primary/90 transition-transform active:scale-95 shadow-sm"
                                    >
                                        {copiedWebhook ? <FiCheck size={14} /> : <FiCopy size={14} />}
                                        {copiedWebhook ? 'Copiado' : 'Copiar URL'}
                                    </button>
                                </div>
                                <p className="text-xs text-on-surface-variant font-mono bg-surface-container-lowest p-2.5 rounded-xl border border-outline-variant/30 break-all select-all">
                                    {webhookUrl}
                                </p>
                                <p className="text-xs text-on-surface-variant">
                                    Agrega esta URL en tu Dashboard de PayPal Webhooks y suscríbete a los eventos: 
                                    <strong className="text-on-surface"> BILLING.SUBSCRIPTION.ACTIVATED</strong>, 
                                    <strong className="text-on-surface"> PAYMENT.SALE.COMPLETED</strong>, 
                                    <strong className="text-on-surface"> BILLING.SUBSCRIPTION.CANCELLED</strong>.
                                </p>
                            </div>

                        </div>

                        {/* Botón de Guardar */}
                        <div className="p-6 md:p-8 bg-surface-container-low/50 border-t border-outline-variant/20 flex justify-end">
                            <button
                                type="submit"
                                disabled={saving}
                                className="px-8 py-3 bg-primary hover:bg-primary/90 text-on-primary font-bold rounded-full shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 flex items-center gap-2"
                            >
                                {saving ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        Guardando...
                                    </>
                                ) : (
                                    <>
                                        <FiSave size={18} />
                                        Guardar Configuraciones
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </form>
            )}
        </div>
    );
}
