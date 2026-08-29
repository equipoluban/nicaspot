import React, { useState, useEffect } from 'react';
import { apiFetch, downloadPdfInvoice } from '../services/api';
import PricingPage from './PricingPage';
import PaymentMethodsSection from '../components/profile/PaymentMethodsSection';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

export default function MySubscriptionPage() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('overview');
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [downloadingId, setDownloadingId] = useState(null);
    const [nextBillingDate, setNextBillingDate] = useState(null);
    const [profile, setProfile] = useState(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const invoicesResp = await apiFetch('invoices');
            
            // Usar el usuario del contexto en lugar de hacer otra petición a users/me
            if (user) {
                setProfile(user);
            }

            if (invoicesResp.success) {
                setInvoices(invoicesResp.data);
                if (invoicesResp.data.length > 0) {
                    const latestInvoice = invoicesResp.data[0];
                    const date = new Date(latestInvoice.created_at);
                    if (latestInvoice.billing_cycle === 'annual') {
                        date.setFullYear(date.getFullYear() + 1);
                    } else {
                        date.setMonth(date.getMonth() + 1);
                    }
                    setNextBillingDate(date.toLocaleDateString());
                }
            }
        } catch (error) {
            console.error('Error cargando datos:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadPDF = async (invoice) => {
        setDownloadingId(invoice.id);
        try {
            await downloadPdfInvoice(invoice.id, invoice.invoice_number);
            toast.success('Factura PDF descargada exitosamente.');
        } catch (error) {
            console.error('Error descargando PDF:', error);
            toast.error('No se pudo descargar el PDF de la factura.');
        } finally {
            setDownloadingId(null);
        }
    };

    const handlePrintInvoice = (invoice) => {
        const printWindow = window.open('', '_blank');
        const html = `
            <html>
                <head>
                    <title>Factura ${invoice.invoice_number}</title>
                    <style>
                        body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
                        .header { border-bottom: 2px solid #eee; padding-bottom: 20px; margin-bottom: 20px; }
                        .header h1 { margin: 0; color: #4f46e5; }
                        .details { margin-bottom: 30px; }
                        .details p { margin: 5px 0; }
                        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                        th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
                        th { background-color: #f8fafc; }
                        .total { font-weight: bold; font-size: 1.2em; text-align: right; margin-top: 20px; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h1>Nicaspot S.A.</h1>
                        <p>Factura de Servicio</p>
                    </div>
                    <div class="details">
                        <p><strong>N° de Factura:</strong> ${invoice.invoice_number}</p>
                        <p><strong>Fecha:</strong> ${new Date(invoice.created_at).toLocaleDateString()}</p>
                        <p><strong>Estado:</strong> Pagado</p>
                        ${invoice.card_brand ? `<p><strong>Método:</strong> ${invoice.card_brand} (•••• ${invoice.card_last4})</p>` : ''}
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th>Descripción</th>
                                <th>Ciclo</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>${invoice.description || ('Suscripción Plan ' + invoice.plan_id.toUpperCase())}</td>
                                <td>${invoice.billing_cycle === 'annual' ? 'Anual' : 'Mensual'}</td>
                                <td>$${invoice.amount} USD</td>
                            </tr>
                        </tbody>
                    </table>
                    <div class="total">
                        Total Pagado: $${invoice.amount} USD
                    </div>
                    <p style="margin-top: 50px; font-size: 12px; color: #888; text-align: center;">
                        Gracias por usar Nicaspot.<br/>
                        Para consultas o soporte, contactar a soporte@nicaspot.com
                    </p>
                </body>
            </html>
        `;
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.onload = function() {
            printWindow.print();
        };
    };

    const handleCancelSubscription = async () => {
        if (!window.confirm('¿Estás seguro de que deseas cancelar tu suscripción? Perderás acceso a los beneficios Pro/Enterprise al finalizar tu ciclo actual.')) {
            return;
        }
        
        setLoading(true);
        try {
            const resp = await apiFetch('paypal/cancel-subscription', 'POST');
            if (resp.success) {
                toast.success(resp.message);
                window.location.reload();
            }
        } catch (error) {
            console.error('Error cancelando:', error);
            toast.error('Error al intentar cancelar la suscripción.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen p-margin-mobile md:p-margin-desktop bg-background">
            <div className="max-w-6xl mx-auto">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                    <div>
                        <h1 className="text-display-sm font-bold text-on-surface">Mi Suscripción</h1>
                        <p className="text-body-lg text-on-surface-variant mt-1">Gestiona tu plan, facturas electrónicas y métodos de pago</p>
                        {profile?.subscription && (
                            <div className="mt-4 mb-2">
                                <span className="text-label-md font-bold text-on-surface-variant uppercase tracking-wider mr-2">Plan Actual:</span>
                                <span className="text-headline-sm font-bold text-primary">{profile.subscription.typeName}</span>
                            </div>
                        )}
                        {nextBillingDate && (
                            <div className="mt-2 inline-flex items-center gap-2 bg-primary-container text-on-primary-container px-3.5 py-1.5 rounded-full">
                                <span className="material-symbols-outlined text-[18px]">calendar_month</span>
                                <span className="text-label-sm font-bold">Próximo ciclo de facturación: {nextBillingDate}</span>
                            </div>
                        )}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <button 
                            onClick={() => setActiveTab('plan')}
                            className="bg-primary text-on-primary hover:bg-primary/90 px-6 py-3 rounded-full font-label-md font-bold transition-transform hover:scale-[1.02] shadow-sm flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined text-[20px]">rocket_launch</span>
                            Actualizar Plan
                        </button>
                        {profile?.subscription && profile.subscription.typeName && !profile.subscription.typeName.toLowerCase().includes('gratis') && (
                            <button 
                                onClick={handleCancelSubscription}
                                className="bg-error-container text-on-error-container hover:bg-error hover:text-on-error px-6 py-3 rounded-full font-label-md font-bold transition-colors shadow-sm"
                            >
                                Cancelar Suscripción
                            </button>
                        )}
                    </div>
                </div>
                
                {/* Tabs de Navegación */}
                <div className="flex gap-2 mb-8 overflow-x-auto pb-2 no-scrollbar">
                    <button 
                        onClick={() => setActiveTab('overview')}
                        className={`py-3 px-6 rounded-full font-label-md font-bold whitespace-nowrap transition-all duration-200 ${activeTab === 'overview' ? 'bg-primary text-on-primary shadow-sm' : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high'}`}
                    >
                        Resumen del Plan
                    </button>
                    <button 
                        onClick={() => setActiveTab('payment_methods')}
                        className={`py-3 px-6 rounded-full font-label-md font-bold whitespace-nowrap transition-all duration-200 ${activeTab === 'payment_methods' ? 'bg-primary text-on-primary shadow-sm' : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high'}`}
                    >
                        Métodos de Pago y Tarjetas
                    </button>
                    <button 
                        onClick={() => setActiveTab('invoices')}
                        className={`py-3 px-6 rounded-full font-label-md font-bold whitespace-nowrap transition-all duration-200 ${activeTab === 'invoices' ? 'bg-primary text-on-primary shadow-sm' : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high'}`}
                    >
                        Mis Facturas y Descargas
                    </button>
                    {activeTab === 'plan' && (
                        <button 
                            className={`py-3 px-6 rounded-full font-label-md font-bold whitespace-nowrap transition-all duration-200 bg-primary text-on-primary shadow-sm`}
                        >
                            Elegir Nuevo Plan
                        </button>
                    )}
                </div>

                {/* Tab: Overview */}
                {activeTab === 'overview' && (
                    <div className="bg-surface-container-lowest rounded-[32px] shadow-sm border border-outline-variant/30 p-8 text-center flex flex-col items-center">
                        <h2 className="text-headline-sm font-bold text-on-surface mb-2">Tu Plan Actual</h2>
                        <div className="mt-4 p-8 bg-primary/10 rounded-[24px] border border-primary/20 w-full max-w-xl">
                            <h3 className="text-display-sm font-bold text-primary mb-2">
                                {profile?.subscription?.typeName || 'Plan Gratis'}
                            </h3>
                            <p className="text-body-lg text-on-surface-variant mb-6">
                                {nextBillingDate 
                                    ? `Tu suscripción está activa. Próximo ciclo de cobro: ${nextBillingDate}.` 
                                    : 'Disfruta de las características básicas. ¡Sube de nivel para obtener más ventas y catálogos ilimitados!'}
                            </p>
                            <button 
                                onClick={() => setActiveTab('plan')}
                                className="bg-primary text-on-primary px-8 py-3 rounded-full font-bold shadow-md hover:bg-primary/90 transition-transform hover:scale-105"
                            >
                                Cambiar / Actualizar Plan
                            </button>
                        </div>
                    </div>
                )}

                {/* Tab: Métodos de Pago */}
                {activeTab === 'payment_methods' && (
                    <PaymentMethodsSection />
                )}

                {/* Tab: Planes / Checkout */}
                {activeTab === 'plan' && (
                    <PricingPage />
                )}

                {/* Tab: Facturas */}
                {activeTab === 'invoices' && (
                    <div className="bg-surface-container-lowest rounded-[32px] shadow-sm border border-outline-variant/30 overflow-hidden">
                        <div className="p-8 border-b border-outline-variant/20 bg-surface-container-low/30">
                            <h2 className="text-headline-sm font-bold text-on-surface flex items-center">
                                <span className="material-symbols-outlined mr-3 text-primary text-[28px]">receipt_long</span>
                                Historial de Pagos y Facturas Electrónicas
                            </h2>
                            <p className="text-body-md text-on-surface-variant mt-2 ml-10">
                                Descarga tus comprobantes oficiales generados en PDF listos para imprimir o deducción fiscal.
                            </p>
                        </div>
                        
                        {loading ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-outline-variant/20">
                                    <thead className="bg-surface-container-low">
                                        <tr>
                                            <th className="px-8 py-5 text-left"><div className="h-4 bg-gray-200 animate-pulse rounded w-24"></div></th>
                                            <th className="px-8 py-5 text-left"><div className="h-4 bg-gray-200 animate-pulse rounded w-20"></div></th>
                                            <th className="px-8 py-5 text-left"><div className="h-4 bg-gray-200 animate-pulse rounded w-32"></div></th>
                                            <th className="px-8 py-5 text-left"><div className="h-4 bg-gray-200 animate-pulse rounded w-20"></div></th>
                                            <th className="px-8 py-5 text-left"><div className="h-4 bg-gray-200 animate-pulse rounded w-20"></div></th>
                                            <th className="px-8 py-5 text-right"><div className="h-4 bg-gray-200 animate-pulse rounded w-16 ml-auto"></div></th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-surface-container-lowest divide-y divide-outline-variant/10">
                                        {[1, 2, 3].map((n) => (
                                            <tr key={`skel-${n}`}>
                                                <td className="px-8 py-6"><div className="h-5 bg-gray-200 animate-pulse rounded w-24"></div></td>
                                                <td className="px-8 py-6"><div className="h-4 bg-gray-200 animate-pulse rounded w-20"></div></td>
                                                <td className="px-8 py-6"><div className="h-4 bg-gray-200 animate-pulse rounded w-32"></div></td>
                                                <td className="px-8 py-6"><div className="h-6 bg-gray-200 animate-pulse rounded-md w-24"></div></td>
                                                <td className="px-8 py-6"><div className="h-5 bg-gray-200 animate-pulse rounded w-20"></div></td>
                                                <td className="px-8 py-6">
                                                    <div className="flex justify-end gap-2">
                                                        <div className="h-8 w-8 bg-gray-200 animate-pulse rounded-md"></div>
                                                        <div className="h-8 w-8 bg-gray-200 animate-pulse rounded-md"></div>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-outline-variant/20">
                                    <thead className="bg-surface-container-low">
                                        <tr>
                                            <th className="px-8 py-5 text-left text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">N° Factura</th>
                                            <th className="px-8 py-5 text-left text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">Fecha</th>
                                            <th className="px-8 py-5 text-left text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">Descripción</th>
                                            <th className="px-8 py-5 text-left text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">Método</th>
                                            <th className="px-8 py-5 text-left text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">Monto</th>
                                            <th className="px-8 py-5 text-right text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-surface-container-lowest divide-y divide-outline-variant/10">
                                        {invoices.length === 0 ? (
                                            <tr>
                                                <td colSpan="6" className="px-8 py-12 text-center text-on-surface-variant">
                                                    <span className="material-symbols-outlined text-[48px] text-outline mb-3 block">receipt</span>
                                                    <span className="font-label-md">Aún no tienes facturas registradas.</span>
                                                </td>
                                            </tr>
                                        ) : (
                                            invoices.map(invoice => (
                                                <tr key={invoice.id} className="hover:bg-surface-container-lowest transition-colors group">
                                                    <td className="px-8 py-6 whitespace-nowrap text-label-md font-bold text-on-surface font-mono">
                                                        {invoice.invoice_number}
                                                    </td>
                                                    <td className="px-8 py-6 whitespace-nowrap text-body-md text-on-surface-variant">
                                                        {new Date(invoice.created_at).toLocaleDateString()}
                                                    </td>
                                                    <td className="px-8 py-6 text-body-md text-on-surface-variant">
                                                        {invoice.description || `Suscripción ${invoice.plan_id.toUpperCase()}`}
                                                    </td>
                                                    <td className="px-8 py-6 whitespace-nowrap text-body-sm text-on-surface-variant">
                                                        {invoice.card_brand ? (
                                                            <span className="inline-flex items-center gap-1.5 bg-surface-container-high px-2.5 py-1 rounded-md font-mono font-medium">
                                                                <span className="material-symbols-outlined text-[14px]">credit_card</span>
                                                                {invoice.card_brand} {invoice.card_last4 ? `••${invoice.card_last4}` : ''}
                                                            </span>
                                                        ) : (
                                                            <span className="opacity-50">—</span>
                                                        )}
                                                    </td>
                                                    <td className="px-8 py-6 whitespace-nowrap text-label-lg font-bold text-on-surface">
                                                        ${invoice.amount} USD
                                                    </td>
                                                    <td className="px-8 py-6 whitespace-nowrap text-right text-label-md">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button 
                                                                onClick={() => handleDownloadPDF(invoice)}
                                                                disabled={downloadingId === invoice.id}
                                                                className="text-primary hover:text-primary/90 bg-primary/10 hover:bg-primary/20 px-3.5 py-2 rounded-full font-bold flex items-center transition-transform hover:scale-105"
                                                                title="Descargar Factura PDF"
                                                            >
                                                                <span className="material-symbols-outlined text-[18px] mr-1">
                                                                    {downloadingId === invoice.id ? 'sync' : 'download'}
                                                                </span>
                                                                PDF
                                                            </button>
                                                            <button 
                                                                onClick={() => handlePrintInvoice(invoice)}
                                                                className="text-on-surface-variant hover:text-on-surface bg-surface-container-high hover:bg-surface-container-highest px-3.5 py-2 rounded-full font-bold flex items-center transition-colors"
                                                                title="Imprimir / Ver Vista Web"
                                                            >
                                                                <span className="material-symbols-outlined text-[18px] mr-1">print</span>
                                                                Imprimir
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
