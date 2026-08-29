import React, { useState, useEffect, useRef } from 'react';
import { apiFetch } from '../../services/api';
import { toast } from 'react-toastify';
import PolicyModal from './PolicyModal';

export default function CheckoutModal({ isOpen, onClose, selectedPlan = 'pro', initialIsAnnual = false, onSuccess }) {
    if (!isOpen) return null;

    const [isAnnual, setIsAnnual] = useState(initialIsAnnual);
    const [paymentType, setPaymentType] = useState('card'); // 'saved_card' | 'new_card' | 'paypal'
    const [savedCards, setSavedCards] = useState([]);
    const [selectedCardId, setSelectedCardId] = useState(null);
    const [loadingCards, setLoadingCards] = useState(true);
    const [processing, setProcessing] = useState(false);
    
    // Configuración de PayPal desde backend
    const [paypalConfig, setPaypalConfig] = useState(null);
    const [loadingPaypal, setLoadingPaypal] = useState(false);
    const [sdkLoaded, setSdkLoaded] = useState(false);

    // Checkbox de Políticas
    const [acceptedPolicies, setAcceptedPolicies] = useState(false);

    // Modal de Políticas detalladas
    const [policyModalType, setPolicyModalType] = useState(null);

    // Nueva tarjeta en checkout
    const [cardData, setCardData] = useState({
        cardNumber: '',
        cardholderName: '',
        expDate: '',
        cvv: '',
        saveCard: true
    });

    // Estado post-pago exitoso
    const [completedInvoice, setCompletedInvoice] = useState(null);

    useEffect(() => {
        loadSavedCards();
        loadPaypalConfig();
    }, []);

    const loadPaypalConfig = async () => {
        try {
            const res = await apiFetch('paypal/config');
            if (res.success && res.data) {
                setPaypalConfig(res.data);
            }
        } catch (e) {
            console.warn('Error cargando configuración de PayPal:', e);
        }
    };

    const loadSavedCards = async () => {
        setLoadingCards(true);
        try {
            const res = await apiFetch('payment-methods');
            if (res.success && res.data && res.data.length > 0) {
                setSavedCards(res.data);
                const defaultCard = res.data.find(c => c.is_default) || res.data[0];
                setSelectedCardId(defaultCard.id);
                setPaymentType('saved_card');
            } else {
                setSavedCards([]);
                setPaymentType('new_card');
            }
        } catch (e) {
            setPaymentType('new_card');
        } finally {
            setLoadingCards(false);
        }
    };

    const planPrices = {
        pro: {
            monthly: 9.99,
            annual: 99.90,
            name: 'Plan Profesional',
            catalogs: 3,
            products: 50
        },
        enterprise: {
            monthly: 29.99,
            annual: 299.90,
            name: 'Plan Empresarial',
            catalogs: 10,
            products: 200
        }
    };

    const currentPlan = planPrices[selectedPlan] || planPrices.pro;
    const amount = isAnnual ? currentPlan.annual : currentPlan.monthly;
    const billingCycle = isAnnual ? 'annual' : 'monthly';
    const activePaypalPlanId = paypalConfig?.plans?.[selectedPlan]?.[billingCycle];

    // Cargar dinámicamente el SDK de PayPal cuando se selecciona PayPal
    useEffect(() => {
        if (paymentType !== 'paypal' || !paypalConfig?.clientId) return;

        const scriptId = 'paypal-sdk-script';
        let script = document.getElementById(scriptId);

        const initSdk = () => {
            setSdkLoaded(true);
            setLoadingPaypal(false);
        };

        if (!script) {
            setLoadingPaypal(true);
            script = document.createElement('script');
            script.id = scriptId;
            script.src = `https://www.paypal.com/sdk/js?client-id=${paypalConfig.clientId}&vault=true&intent=subscription`;
            script.async = true;
            script.onload = initSdk;
            script.onerror = () => {
                setLoadingPaypal(false);
                console.error('Error al cargar el SDK de PayPal');
            };
            document.body.appendChild(script);
        } else {
            if (window.paypal) {
                initSdk();
            } else {
                script.onload = initSdk;
            }
        }
    }, [paymentType, paypalConfig]);

    // Renderizar botones de suscripción de PayPal
    useEffect(() => {
        if (paymentType === 'paypal' && sdkLoaded && window.paypal && activePaypalPlanId) {
            const container = document.getElementById('paypal-button-container');
            if (container) {
                container.innerHTML = '';
                try {
                    window.paypal.Buttons({
                        style: {
                            shape: 'pill',
                            color: 'gold',
                            layout: 'vertical',
                            label: 'subscribe'
                        },
                        createSubscription: (data, actions) => {
                            if (!acceptedPolicies) {
                                toast.warning('Debes leer y aceptar las Políticas y Términos antes de continuar.');
                                throw new Error('Políticas no aceptadas');
                            }
                            return actions.subscription.create({
                                plan_id: activePaypalPlanId
                            });
                        },
                        onApprove: async (data) => {
                            setProcessing(true);
                            try {
                                const res = await apiFetch('paypal/save-subscription', 'POST', {
                                    subscriptionID: data.subscriptionID,
                                    plan_id: selectedPlan,
                                    billing_cycle: billingCycle,
                                    amount,
                                    card_brand: 'PayPal'
                                });

                                if (res.success) {
                                    toast.success('¡Suscripción activada exitosamente con PayPal!');
                                    setCompletedInvoice({
                                        invoiceNumber: res.invoice_number || 'INV-' + Date.now(),
                                        amount,
                                        billingCycle,
                                        planName: currentPlan.name
                                    });
                                    if (onSuccess) onSuccess();
                                } else {
                                    toast.error(res.message || 'Error procesando suscripción');
                                }
                            } catch (err) {
                                toast.error('Error al registrar la suscripción en el servidor.');
                            } finally {
                                setProcessing(false);
                            }
                        },
                        onError: (err) => {
                            console.error('Error PayPal SDK:', err);
                            toast.error('Ocurrió un inconveniente con PayPal. Por favor verifica tus datos.');
                        }
                    }).render('#paypal-button-container');
                } catch (e) {
                    console.error('Error renderizando botón de PayPal:', e);
                }
            }
        }
    }, [paymentType, sdkLoaded, activePaypalPlanId, selectedPlan, billingCycle, acceptedPolicies, amount]);

    const handleCardNumberChange = (e) => {
        let val = e.target.value.replace(/\D/g, '').slice(0, 16);
        let formatted = val.match(/.{1,4}/g)?.join(' ') || val;
        setCardData({ ...cardData, cardNumber: formatted });
    };

    const handleExpDateChange = (e) => {
        let val = e.target.value.replace(/\D/g, '').slice(0, 4);
        if (val.length >= 2) {
            val = val.slice(0, 2) + ' / ' + val.slice(2);
        }
        setCardData({ ...cardData, expDate: val });
    };

    const detectBrand = (num) => {
        const cleaned = num.replace(/\D/g, '');
        if (/^4/.test(cleaned)) return 'Visa';
        if (/^5[1-5]/.test(cleaned) || /^2[2-7]/.test(cleaned)) return 'Mastercard';
        if (/^3[47]/.test(cleaned)) return 'American Express';
        if (/^6(?:011|5)/.test(cleaned)) return 'Discover';
        return 'Tarjeta';
    };

    const handlePaymentSubmit = async () => {
        if (!acceptedPolicies) {
            toast.warning('Debes leer y aceptar las Políticas y Términos antes de continuar.');
            return;
        }

        setProcessing(true);

        try {
            let cardBrand = '';
            let cardLast4 = '';
            let paymentMethodId = null;

            if (paymentType === 'saved_card') {
                const card = savedCards.find(c => c.id === selectedCardId);
                if (card) {
                    cardBrand = card.card_brand;
                    cardLast4 = card.last4;
                    paymentMethodId = card.id;
                }
            } else if (paymentType === 'new_card') {
                const cleanedNumber = cardData.cardNumber.replace(/\D/g, '');
                if (cleanedNumber.length < 13) {
                    toast.error('Número de tarjeta inválido.');
                    setProcessing(false);
                    return;
                }

                const expParts = cardData.expDate.split('/').map(s => s.trim());
                if (expParts.length < 2) {
                    toast.error('Fecha de expiración inválida (MM / AA).');
                    setProcessing(false);
                    return;
                }

                cardBrand = detectBrand(cleanedNumber);
                cardLast4 = cleanedNumber.slice(-4);

                // Guardar la tarjeta si el usuario lo solicita
                if (cardData.saveCard) {
                    try {
                        const saveRes = await apiFetch('payment-methods', 'POST', {
                            cardNumber: cleanedNumber,
                            cardholderName: cardData.cardholderName,
                            expMonth: parseInt(expParts[0], 10),
                            expYear: parseInt(expParts[1], 10),
                            cvv: cardData.cvv,
                            isDefault: true
                        });
                        if (saveRes.success && saveRes.data) {
                            paymentMethodId = saveRes.data.id;
                        }
                    } catch (e) {
                        console.warn('No se pudo guardar la tarjeta como método recurrente:', e);
                    }
                }
            } else if (paymentType === 'paypal') {
                // Fallback directo si no usa el widget o está en modo demo
                cardBrand = 'PayPal';
            }

            const subscriptionID = paymentType === 'paypal' 
                ? 'I-PP-' + Math.random().toString(36).substr(2, 9).toUpperCase()
                : 'SUB-CARD-' + Math.random().toString(36).substr(2, 9).toUpperCase();

            // Guardar suscripción y generar factura en el backend
            const res = await apiFetch('paypal/save-subscription', 'POST', {
                subscriptionID,
                plan_id: selectedPlan,
                billing_cycle: billingCycle,
                amount,
                card_brand: cardBrand,
                card_last4: cardLast4,
                payment_method_id: paymentMethodId
            });

            if (res.success) {
                toast.success('¡Pago procesado y suscripción activada!');
                setCompletedInvoice({
                    invoiceNumber: res.invoice_number || 'INV-' + Date.now(),
                    amount,
                    billingCycle,
                    planName: currentPlan.name
                });
                if (onSuccess) onSuccess();
            } else {
                toast.error(res.message || 'Error procesando el cobro.');
            }
        } catch (error) {
            toast.error('Error de conexión al procesar el pago.');
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-scrim/70 backdrop-blur-md animate-fadeIn">
            <div className="bg-surface rounded-[32px] max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-outline-variant/30 overflow-hidden">
                
                {/* Header */}
                <div className="p-6 md:p-8 border-b border-outline-variant/20 flex items-center justify-between bg-surface-container-low">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-primary text-on-primary flex items-center justify-center shadow-md">
                            <span className="material-symbols-outlined text-[26px]">shopping_bag</span>
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
                                Checkout Seguro SSL
                            </span>
                            <h3 className="text-headline-sm font-bold text-on-surface mt-0.5">Finalizar Suscripción</h3>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 rounded-full bg-surface-container-high hover:bg-surface-container-highest text-on-surface flex items-center justify-center transition-colors"
                    >
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 md:p-8 overflow-y-auto flex-1 space-y-6">

                    {completedInvoice ? (
                        /* Pantalla de Éxito */
                        <div className="text-center py-6 space-y-6">
                            <div className="w-20 h-20 rounded-full bg-emerald-500/10 text-emerald-500 border-2 border-emerald-500/30 flex items-center justify-center mx-auto animate-bounce">
                                <span className="material-symbols-outlined text-[44px]">check_circle</span>
                            </div>
                            <div>
                                <h3 className="text-headline-sm font-bold text-on-surface">¡Pago Completado con Éxito!</h3>
                                <p className="text-body-md text-on-surface-variant mt-2 max-w-md mx-auto">
                                    Tu suscripción al <strong>{completedInvoice.planName}</strong> ya está activa. Hemos enviado la factura electrónica en formato PDF a tu correo electrónico.
                                </p>
                            </div>

                            <div className="bg-surface-container-low rounded-2xl p-6 border border-outline-variant/30 text-left max-w-md mx-auto space-y-2">
                                <div className="flex justify-between text-body-md text-on-surface-variant">
                                    <span>N° de Factura:</span>
                                    <strong className="text-on-surface font-mono">{completedInvoice.invoiceNumber}</strong>
                                </div>
                                <div className="flex justify-between text-body-md text-on-surface-variant">
                                    <span>Total Pagado:</span>
                                    <strong className="text-primary text-title-md font-bold">${Number(completedInvoice.amount).toFixed(2)} USD</strong>
                                </div>
                                <div className="flex justify-between text-body-md text-on-surface-variant">
                                    <span>Ciclo:</span>
                                    <span className="capitalize">{completedInvoice.billingCycle === 'annual' ? 'Anual' : 'Mensual'}</span>
                                </div>
                            </div>

                            <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
                                <button
                                    onClick={() => {
                                        window.location.reload();
                                    }}
                                    className="px-8 py-3.5 bg-primary text-on-primary font-bold rounded-full hover:bg-primary/90 transition-transform hover:scale-105 shadow-md"
                                >
                                    Ir a Mi Panel de Catálogos
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Resumen del Plan Seleccionado */}
                            <div className="bg-gradient-to-br from-primary/10 via-surface-container-low to-primary/5 rounded-3xl p-6 border border-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <span className="text-xs font-bold uppercase tracking-wider text-primary">Resumen del Pedido</span>
                                    <h4 className="text-title-lg font-bold text-on-surface mt-1">{currentPlan.name}</h4>
                                    <p className="text-body-sm text-on-surface-variant">
                                        Incluye {currentPlan.catalogs} Catálogos activos y {currentPlan.products} productos por catálogo.
                                    </p>
                                </div>

                                <div className="text-right sm:border-l border-outline-variant/30 sm:pl-6">
                                    <div className="flex items-center gap-2 justify-end">
                                        <button
                                            type="button"
                                            onClick={() => setIsAnnual(false)}
                                            className={`text-xs px-3 py-1 rounded-full font-bold transition-all ${!isAnnual ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface-variant'}`}
                                        >
                                            Mes
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setIsAnnual(true)}
                                            className={`text-xs px-3 py-1 rounded-full font-bold transition-all ${isAnnual ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface-variant'}`}
                                        >
                                            Año (-17%)
                                        </button>
                                    </div>
                                    <div className="mt-2">
                                        <span className="text-headline-md font-bold text-primary">${amount}</span>
                                        <span className="text-xs text-on-surface-variant ml-1">{isAnnual ? '/año' : '/mes'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Selector de Método de Pago */}
                            <div>
                                <label className="block text-label-lg font-bold text-on-surface mb-3">
                                    Selecciona tu Método de Pago
                                </label>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                                    {savedCards.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setPaymentType('saved_card')}
                                            className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                                                paymentType === 'saved_card'
                                                    ? 'border-primary bg-primary/10 ring-2 ring-primary/40'
                                                    : 'border-outline-variant/40 bg-surface-container-low hover:border-outline-variant/80'
                                            }`}
                                        >
                                            <span className="material-symbols-outlined text-primary mb-2">credit_card</span>
                                            <span className="font-bold text-body-md text-on-surface">Tarjeta Guardada</span>
                                            <span className="text-xs text-on-surface-variant">{savedCards.length} disponible(s)</span>
                                        </button>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => setPaymentType('new_card')}
                                        className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                                            paymentType === 'new_card'
                                                ? 'border-primary bg-primary/10 ring-2 ring-primary/40'
                                                : 'border-outline-variant/40 bg-surface-container-low hover:border-outline-variant/80'
                                        }`}
                                    >
                                        <span className="material-symbols-outlined text-primary mb-2">add_card</span>
                                        <span className="font-bold text-body-md text-on-surface">Nueva Tarjeta</span>
                                        <span className="text-xs text-on-surface-variant">Débito o Crédito</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setPaymentType('paypal')}
                                        className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                                            paymentType === 'paypal'
                                                ? 'border-primary bg-primary/10 ring-2 ring-primary/40'
                                                : 'border-outline-variant/40 bg-surface-container-low hover:border-outline-variant/80'
                                        }`}
                                    >
                                        <span className="material-symbols-outlined text-amber-500 mb-2">account_balance_wallet</span>
                                        <span className="font-bold text-body-md text-on-surface">PayPal</span>
                                        <span className="text-xs text-on-surface-variant">Suscripción recurrente</span>
                                    </button>
                                </div>

                                {/* Formulario según método seleccionado */}
                                {paymentType === 'saved_card' && savedCards.length > 0 && (
                                    <div className="space-y-3 bg-surface-container-low p-4 rounded-2xl border border-outline-variant/30">
                                        <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider block">
                                            Selecciona la tarjeta para este cobro:
                                        </label>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {savedCards.map(card => (
                                                <label
                                                    key={card.id}
                                                    className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                                                        selectedCardId === card.id
                                                            ? 'border-primary bg-primary/10 font-bold'
                                                            : 'border-outline-variant/30 bg-surface'
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <input
                                                            type="radio"
                                                            name="saved_card"
                                                            checked={selectedCardId === card.id}
                                                            onChange={() => setSelectedCardId(card.id)}
                                                            className="accent-primary"
                                                        />
                                                        <div>
                                                            <div className="text-body-md text-on-surface font-mono">
                                                                {card.card_brand} •••• {card.last4}
                                                            </div>
                                                            <div className="text-xs text-on-surface-variant">
                                                                Exp: {String(card.exp_month).padStart(2, '0')}/{String(card.exp_year).slice(-2)}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {card.is_default ? (
                                                        <span className="text-[10px] bg-primary/20 text-primary font-bold px-2 py-0.5 rounded-full">
                                                            Principal
                                                        </span>
                                                    ) : null}
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {paymentType === 'new_card' && (
                                    <div className="space-y-4 bg-surface-container-low p-5 rounded-2xl border border-outline-variant/30">
                                        <div>
                                            <label className="block text-label-sm font-bold text-on-surface mb-1">
                                                Número de Tarjeta
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    placeholder="4000 1234 5678 9010"
                                                    value={cardData.cardNumber}
                                                    onChange={handleCardNumberChange}
                                                    className="w-full px-4 py-2.5 rounded-xl bg-surface border border-outline-variant/40 focus:border-primary focus:outline-none text-on-surface font-mono tracking-wider"
                                                />
                                                <span className="absolute right-3 top-2.5 text-xs font-bold px-2 py-0.5 bg-surface-container-high text-primary rounded uppercase">
                                                    {detectBrand(cardData.cardNumber)}
                                                </span>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-label-sm font-bold text-on-surface mb-1">
                                                Nombre en la Tarjeta
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="JUAN PEREZ"
                                                value={cardData.cardholderName}
                                                onChange={(e) => setCardData({ ...cardData, cardholderName: e.target.value.toUpperCase() })}
                                                className="w-full px-4 py-2.5 rounded-xl bg-surface border border-outline-variant/40 focus:border-primary focus:outline-none text-on-surface uppercase"
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-label-sm font-bold text-on-surface mb-1">
                                                    Vence (MM / AA)
                                                </label>
                                                <input
                                                    type="text"
                                                    placeholder="12 / 28"
                                                    value={cardData.expDate}
                                                    onChange={handleExpDateChange}
                                                    className="w-full px-4 py-2.5 rounded-xl bg-surface border border-outline-variant/40 focus:border-primary focus:outline-none text-on-surface font-mono text-center"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-label-sm font-bold text-on-surface mb-1">
                                                    CVV / CVC
                                                </label>
                                                <input
                                                    type="password"
                                                    maxLength={4}
                                                    placeholder="123"
                                                    value={cardData.cvv}
                                                    onChange={(e) => setCardData({ ...cardData, cvv: e.target.value.replace(/\D/g, '') })}
                                                    className="w-full px-4 py-2.5 rounded-xl bg-surface border border-outline-variant/40 focus:border-primary focus:outline-none text-on-surface font-mono text-center"
                                                />
                                            </div>
                                        </div>

                                        <label className="flex items-center gap-2 cursor-pointer pt-1">
                                            <input
                                                type="checkbox"
                                                checked={cardData.saveCard}
                                                onChange={(e) => setCardData({ ...cardData, saveCard: e.target.checked })}
                                                className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                                            />
                                            <span className="text-body-sm text-on-surface">
                                                Guardar tarjeta de forma segura para futuras renovaciones automáticas
                                            </span>
                                        </label>
                                    </div>
                                )}

                                {paymentType === 'paypal' && (
                                    <div className="space-y-4">
                                        <div className="bg-amber-500/10 border border-amber-500/20 p-5 rounded-2xl text-center space-y-3">
                                            <div className="font-bold text-on-surface text-title-md flex items-center justify-center gap-2">
                                                <span className="material-symbols-outlined text-amber-600">verified</span>
                                                Suscripción Segura con PayPal
                                            </div>
                                            <p className="text-body-sm text-on-surface-variant max-w-md mx-auto">
                                                Facturación recurrente automática de ${amount} USD {isAnnual ? 'anual' : 'mensual'} mediante el flujo oficial de PayPal Subscriptions.
                                            </p>

                                            {loadingPaypal && (
                                                <div className="flex items-center justify-center gap-2 text-sm text-on-surface-variant py-3">
                                                    <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                                                    <span>Inicializando pasarela de PayPal...</span>
                                                </div>
                                            )}

                                            {/* Contenedor del Botón Oficial de PayPal */}
                                            {activePaypalPlanId ? (
                                                <div className="pt-2">
                                                    {!acceptedPolicies ? (
                                                        <p className="text-xs text-amber-700 dark:text-amber-300 font-medium bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20">
                                                            Acepta las políticas abajo para activar el botón de PayPal
                                                        </p>
                                                    ) : null}
                                                    <div 
                                                        id="paypal-button-container" 
                                                        className={`min-h-[48px] max-w-sm mx-auto transition-opacity ${!acceptedPolicies ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}
                                                    ></div>
                                                </div>
                                            ) : (
                                                <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/30 text-xs text-on-surface-variant text-left space-y-2">
                                                    <div className="font-bold text-on-surface flex items-center gap-1.5">
                                                        <span className="material-symbols-outlined text-[18px] text-primary">info</span>
                                                        Configuración de Planes de PayPal
                                                    </div>
                                                    <p>
                                                        Si aún no has configurado los Plan IDs de PayPal en el panel de SuperAdmin, puedes continuar la suscripción de prueba haciendo clic en el botón de abajo o utilizando una tarjeta.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* ─── POLÍTICAS OBLIGATORIAS ───────────────────────────────── */}
                            <div className="bg-surface-container-low p-5 rounded-3xl border border-outline-variant/30 space-y-4">
                                <div className="flex items-center gap-2 text-primary font-bold text-label-lg">
                                    <span className="material-symbols-outlined text-[20px]">policy</span>
                                    Políticas y Condiciones del Servicio
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                                    <button
                                        type="button"
                                        onClick={() => setPolicyModalType('refund')}
                                        className="p-3 bg-surface rounded-2xl border border-outline-variant/30 text-left hover:border-primary transition-colors group flex flex-col justify-between"
                                    >
                                        <div className="font-bold text-on-surface flex items-center justify-between">
                                            <span>Reembolsos</span>
                                            <span className="material-symbols-outlined text-[16px] text-primary group-hover:translate-x-0.5 transition-transform">open_in_new</span>
                                        </div>
                                        <p className="text-on-surface-variant text-[11px] mt-1">7 días de garantía 100% de devolución.</p>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setPolicyModalType('terms')}
                                        className="p-3 bg-surface rounded-2xl border border-outline-variant/30 text-left hover:border-primary transition-colors group flex flex-col justify-between"
                                    >
                                        <div className="font-bold text-on-surface flex items-center justify-between">
                                            <span>Términos</span>
                                            <span className="material-symbols-outlined text-[16px] text-primary group-hover:translate-x-0.5 transition-transform">open_in_new</span>
                                        </div>
                                        <p className="text-on-surface-variant text-[11px] mt-1">Renovación y cancelación sin permanencia.</p>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setPolicyModalType('privacy')}
                                        className="p-3 bg-surface rounded-2xl border border-outline-variant/30 text-left hover:border-primary transition-colors group flex flex-col justify-between"
                                    >
                                        <div className="font-bold text-on-surface flex items-center justify-between">
                                            <span>Privacidad</span>
                                            <span className="material-symbols-outlined text-[16px] text-primary group-hover:translate-x-0.5 transition-transform">open_in_new</span>
                                        </div>
                                        <p className="text-on-surface-variant text-[11px] mt-1">Cifrado SSL 256 bits y protección total.</p>
                                    </button>
                                </div>

                                {/* Checkbox Obligatorio */}
                                <div className="p-3.5 bg-primary/5 rounded-2xl border border-primary/20">
                                    <label className="flex items-start gap-3 cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            checked={acceptedPolicies}
                                            onChange={(e) => setAcceptedPolicies(e.target.checked)}
                                            className="w-5 h-5 rounded text-primary focus:ring-primary accent-primary mt-0.5 flex-shrink-0"
                                        />
                                        <span className="text-body-sm font-medium text-on-surface leading-tight">
                                            He leído, comprendo y <strong>acepto expresamente los Términos y Condiciones</strong>, la <strong>Política de Privacidad</strong> y la <strong>Política de Reembolso</strong> de NicaSpot. Autorizo el débito de ${amount} USD para la activación inmediata de mi suscripción.
                                        </span>
                                    </label>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Footer de Acciones */}
                {!completedInvoice && (
                    <div className="p-6 border-t border-outline-variant/20 bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-left w-full sm:w-auto">
                            <span className="text-xs text-on-surface-variant block">Total a Facturar Hoy:</span>
                            <span className="text-title-lg font-bold text-primary">${amount} USD</span>
                        </div>

                        <div className="flex gap-3 w-full sm:w-auto">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={processing}
                                className="flex-1 sm:flex-initial py-3 px-6 rounded-full bg-surface-container-high text-on-surface font-bold text-label-md hover:bg-surface-container-highest transition-colors"
                            >
                                Cancelar
                            </button>

                            {/* Si no hay botón de PayPal activo o es pago con tarjeta, se muestra el botón primario */}
                            {(paymentType !== 'paypal' || !activePaypalPlanId) && (
                                <button
                                    type="button"
                                    onClick={handlePaymentSubmit}
                                    disabled={!acceptedPolicies || processing}
                                    className={`flex-1 sm:flex-initial py-3.5 px-8 rounded-full font-bold text-label-lg transition-all flex items-center justify-center gap-2 shadow-md ${
                                        acceptedPolicies && !processing
                                            ? 'bg-primary text-on-primary hover:bg-primary/90 hover:scale-105 active:scale-95'
                                            : 'bg-surface-container-high text-on-surface-variant opacity-60 cursor-not-allowed'
                                    }`}
                                    title={!acceptedPolicies ? 'Debes marcar la casilla de aceptación de políticas' : ''}
                                >
                                    {processing ? (
                                        <>
                                            <span className="material-symbols-outlined text-[20px] animate-spin">sync</span>
                                            Procesando Pago...
                                        </>
                                    ) : (
                                        <>
                                            <span className="material-symbols-outlined text-[20px]">lock</span>
                                            {paymentType === 'paypal' ? `Continuar con PayPal ($${amount})` : `Pagar y Activar Plan ($${amount})`}
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Modal de Políticas Detalladas */}
            <PolicyModal
                isOpen={!!policyModalType}
                type={policyModalType}
                onClose={() => setPolicyModalType(null)}
            />
        </div>
    );
}
