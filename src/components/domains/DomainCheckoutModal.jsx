import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../services/api';
import { toast } from 'react-toastify';
import { FiX, FiGlobe, FiCheck, FiCreditCard, FiRefreshCw } from 'react-icons/fi';

/**
 * DomainCheckoutModal
 * Flujo de pago para compra de dominio. Se abre desde DomainManagerModal
 * despues de que el usuario confirma que dominio quiere comprar.
 *
 * Props:
 *  isOpen         — boolean
 *  onClose        — fn()
 *  domainItem     — { domain, price, renew_price, tld }
 *  catalogId      — number | null  (para vincular al catalogo tras el pago)
 *  onSuccess      — fn(domain, invoiceNumber)
 */
export default function DomainCheckoutModal({ isOpen, onClose, domainItem, catalogId, onSuccess }) {
    if (!isOpen || !domainItem) return null;

    const [paymentType, setPaymentType] = useState('saved_card');
    const [savedCards, setSavedCards] = useState([]);
    const [selectedCardId, setSelectedCardId] = useState(null);
    const [loadingCards, setLoadingCards] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [acceptedPolicies, setAcceptedPolicies] = useState(false);
    const [completedData, setCompletedData] = useState(null);

    const [cardData, setCardData] = useState({
        cardNumber: '',
        cardholderName: '',
        expDate: '',
        cvv: '',
        saveCard: true
    });

    useEffect(() => {
        loadSavedCards();
    }, []);

    const loadSavedCards = async () => {
        setLoadingCards(true);
        try {
            const res = await apiFetch('payment-methods');
            if (res.success && res.data && res.data.length > 0) {
                setSavedCards(res.data);
                const def = res.data.find(c => c.is_default) || res.data[0];
                setSelectedCardId(def.id);
                setPaymentType('saved_card');
            } else {
                setSavedCards([]);
                setPaymentType('new_card');
            }
        } catch {
            setPaymentType('new_card');
        } finally {
            setLoadingCards(false);
        }
    };

    const detectBrand = (num) => {
        const n = num.replace(/\D/g, '');
        if (/^4/.test(n)) return 'Visa';
        if (/^5[1-5]/.test(n) || /^2[2-7]/.test(n)) return 'Mastercard';
        if (/^3[47]/.test(n)) return 'American Express';
        if (/^6(?:011|5)/.test(n)) return 'Discover';
        return 'Tarjeta';
    };

    const handleCardNumberChange = (e) => {
        let val = e.target.value.replace(/\D/g, '').slice(0, 16);
        let formatted = val.match(/.{1,4}/g)?.join(' ') || val;
        setCardData({ ...cardData, cardNumber: formatted });
    };

    const handleExpDateChange = (e) => {
        let val = e.target.value.replace(/\D/g, '').slice(0, 4);
        if (val.length >= 2) val = val.slice(0, 2) + ' / ' + val.slice(2);
        setCardData({ ...cardData, expDate: val });
    };

    const handlePay = async () => {
        if (!acceptedPolicies) {
            toast.warning('Debes aceptar los terminos antes de continuar.');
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
                const cleaned = cardData.cardNumber.replace(/\D/g, '');
                if (cleaned.length < 13) {
                    toast.error('Numero de tarjeta invalido.');
                    setProcessing(false);
                    return;
                }
                const expParts = cardData.expDate.split('/').map(s => s.trim());
                if (expParts.length < 2) {
                    toast.error('Fecha de expiracion invalida (MM / AA).');
                    setProcessing(false);
                    return;
                }
                cardBrand = detectBrand(cleaned);
                cardLast4 = cleaned.slice(-4);

                if (cardData.saveCard) {
                    try {
                        const saveRes = await apiFetch('payment-methods', {
                            method: 'POST',
                            body: JSON.stringify({
                                cardNumber: cleaned,
                                cardholderName: cardData.cardholderName,
                                expMonth: parseInt(expParts[0], 10),
                                expYear: parseInt(expParts[1], 10),
                                cvv: cardData.cvv,
                                isDefault: true
                            })
                        });
                        if (saveRes.success && saveRes.data) paymentMethodId = saveRes.data.id;
                    } catch { /* silenciar */ }
                }
            } else if (paymentType === 'paypal') {
                cardBrand = 'PayPal';
            }

            const res = await apiFetch('domains/pay', {
                method: 'POST',
                body: JSON.stringify({
                    domain: domainItem.domain,
                    catalog_id: catalogId || null,
                    price: domainItem.price,
                    renew_price: domainItem.renew_price,
                    payment_method_type: paymentType,
                    payment_method_id: paymentMethodId,
                    card_brand: cardBrand,
                    card_last4: cardLast4
                })
            });

            if (res.success) {
                setCompletedData(res.data);
                if (onSuccess) onSuccess(res.data.domain, res.data.invoice_number);
            } else {
                toast.error(res.message || 'Error procesando el pago.');
            }
        } catch (error) {
            toast.error(error.message || 'Error de conexion al procesar el pago.');
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <div className="bg-white dark:bg-slate-900 rounded-[28px] max-w-lg w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">

                {/* Header */}
                <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/60">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/30">
                            <FiGlobe size={20} />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 dark:bg-blue-950/50 px-2.5 py-0.5 rounded-full">
                                Checkout Seguro SSL
                            </span>
                            <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">Pago de Dominio</h3>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 flex items-center justify-center transition-colors"
                    >
                        <FiX size={18} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 overflow-y-auto flex-1 space-y-5">

                    {completedData ? (
                        /* Pantalla de exito */
                        <div className="text-center py-6 space-y-5">
                            <div className="w-20 h-20 rounded-full bg-emerald-500/10 border-2 border-emerald-400/40 flex items-center justify-center mx-auto animate-bounce">
                                <FiCheck className="text-emerald-500" size={40} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Pago Completado</h3>
                                <p className="text-sm text-slate-500 mt-1 max-w-xs mx-auto">
                                    Tu dominio ha sido registrado y {completedData.linked_to_catalog ? 'vinculado a tu catalogo' : 'guardado en tu cuenta'}. Hemos enviado la factura a tu correo.
                                </p>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 text-left space-y-2 max-w-xs mx-auto">
                                <div className="flex justify-between text-sm text-slate-500">
                                    <span>Dominio:</span>
                                    <strong className="text-slate-900 dark:text-white font-mono">{completedData.domain}</strong>
                                </div>
                                <div className="flex justify-between text-sm text-slate-500">
                                    <span>Total Pagado:</span>
                                    <strong className="text-blue-600">${Number(completedData.amount).toFixed(2)} USD</strong>
                                </div>
                                <div className="flex justify-between text-sm text-slate-500">
                                    <span>Factura:</span>
                                    <strong className="text-slate-900 dark:text-white font-mono text-xs">{completedData.invoice_number}</strong>
                                </div>
                                <div className="flex justify-between text-sm text-slate-500">
                                    <span>Renovacion anual:</span>
                                    <span className="text-slate-700 dark:text-slate-300">${Number(completedData.renew_price).toFixed(2)} USD</span>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-full shadow-md shadow-blue-500/20 transition hover:scale-105"
                            >
                                Ir a Mis Dominios
                            </button>
                        </div>
                    ) : (
                        <>
                            {/* Resumen del dominio */}
                            <div className="bg-gradient-to-br from-blue-600/10 via-slate-50 to-blue-500/5 dark:from-blue-950/40 dark:via-slate-800/40 dark:to-blue-950/20 rounded-2xl p-5 border border-blue-200 dark:border-blue-900/50 flex items-center justify-between gap-4">
                                <div>
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">Dominio a Registrar</span>
                                    <h4 className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5 font-mono">{domainItem.domain}</h4>
                                    <p className="text-xs text-slate-500 mt-0.5">Renueva a ${domainItem.renew_price} USD/anio</p>
                                </div>
                                <div className="text-right shrink-0 border-l border-slate-200 dark:border-slate-700 pl-4">
                                    <span className="text-2xl font-extrabold text-blue-600">${domainItem.price}</span>
                                    <span className="text-xs text-slate-500 block">USD / 1er anio</span>
                                </div>
                            </div>

                            {/* Metodo de pago */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">
                                    Metodo de Pago
                                </label>

                                <div className={`grid gap-2 mb-4 ${savedCards.length > 0 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                                    {savedCards.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setPaymentType('saved_card')}
                                            className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition-all text-xs ${paymentType === 'saved_card' ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/30 ring-2 ring-blue-500/30' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300'}`}
                                        >
                                            <FiCreditCard className="text-blue-600" size={16} />
                                            <span className="font-bold text-slate-900 dark:text-white">Tarjeta Guardada</span>
                                            <span className="text-slate-400">{savedCards.length} disponible(s)</span>
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => setPaymentType('new_card')}
                                        className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition-all text-xs ${paymentType === 'new_card' ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/30 ring-2 ring-blue-500/30' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300'}`}
                                    >
                                        <span className="text-blue-600 font-bold text-base">+</span>
                                        <span className="font-bold text-slate-900 dark:text-white">Nueva Tarjeta</span>
                                        <span className="text-slate-400">Debito o Credito</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPaymentType('paypal')}
                                        className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition-all text-xs ${paymentType === 'paypal' ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/30 ring-2 ring-blue-500/30' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300'}`}
                                    >
                                        <span className="font-extrabold text-[#003087] dark:text-blue-400 text-sm">Pay</span>
                                        <span className="font-bold text-slate-900 dark:text-white">PayPal</span>
                                        <span className="text-slate-400">Cuenta PayPal</span>
                                    </button>
                                </div>

                                {/* Tarjetas guardadas */}
                                {paymentType === 'saved_card' && (
                                    <div className="space-y-2">
                                        {savedCards.map(card => (
                                            <label key={card.id} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${selectedCardId === card.id ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'}`}>
                                                <input
                                                    type="radio"
                                                    name="saved_card"
                                                    value={card.id}
                                                    checked={selectedCardId === card.id}
                                                    onChange={() => setSelectedCardId(card.id)}
                                                    className="text-blue-600"
                                                />
                                                <span className="flex-1 text-sm font-semibold text-slate-900 dark:text-white">
                                                    {card.card_brand} **** {card.last4}
                                                </span>
                                                <span className="text-xs text-slate-400">
                                                    {card.exp_month}/{card.exp_year}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                )}

                                {/* Nueva tarjeta */}
                                {paymentType === 'new_card' && (
                                    <div className="space-y-3">
                                        <input
                                            type="text"
                                            placeholder="Numero de tarjeta"
                                            value={cardData.cardNumber}
                                            onChange={handleCardNumberChange}
                                            maxLength={19}
                                            autoComplete="cc-number"
                                            inputMode="numeric"
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-mono outline-none focus:border-blue-600 transition"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Nombre del titular"
                                            value={cardData.cardholderName}
                                            onChange={e => setCardData({ ...cardData, cardholderName: e.target.value })}
                                            autoComplete="cc-name"
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:border-blue-600 transition"
                                        />
                                        <div className="grid grid-cols-2 gap-3">
                                            <input
                                                type="text"
                                                placeholder="MM / AA"
                                                value={cardData.expDate}
                                                onChange={handleExpDateChange}
                                                maxLength={7}
                                                autoComplete="cc-exp"
                                                inputMode="numeric"
                                                className="px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-mono outline-none focus:border-blue-600 transition"
                                            />
                                            <input
                                                type="text"
                                                placeholder="CVV"
                                                value={cardData.cvv}
                                                onChange={e => setCardData({ ...cardData, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                                                maxLength={4}
                                                autoComplete="cc-csc"
                                                inputMode="numeric"
                                                className="px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-mono outline-none focus:border-blue-600 transition"
                                            />
                                        </div>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={cardData.saveCard}
                                                onChange={e => setCardData({ ...cardData, saveCard: e.target.checked })}
                                                className="w-4 h-4 rounded text-blue-600"
                                            />
                                            <span className="text-xs text-slate-600 dark:text-slate-400">Guardar tarjeta para futuros pagos</span>
                                        </label>
                                    </div>
                                )}


                                {/* PayPal placeholder */}
                                {paymentType === 'paypal' && (
                                    <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center">
                                        <p className="text-sm font-bold text-[#003087] dark:text-blue-300">
                                            Pago via PayPal procesado de forma segura.
                                        </p>
                                        <p className="text-xs text-slate-500 mt-1">
                                            Al confirmar, se realizara el cargo en tu cuenta PayPal registrada.
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Aceptar terminos */}
                            <label className="flex items-start gap-3 cursor-pointer p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-700">
                                <input
                                    type="checkbox"
                                    checked={acceptedPolicies}
                                    onChange={e => setAcceptedPolicies(e.target.checked)}
                                    className="mt-0.5 w-4 h-4 rounded text-blue-600 border-slate-300"
                                />
                                <span className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                    He leido y acepto los <strong>Terminos de Servicio</strong> y la <strong>Politica de Reembolsos</strong>. Entiendo que el registro de dominios no es reembolsable una vez procesado.
                                </span>
                            </label>

                            {/* Boton de pago */}
                            <button
                                onClick={handlePay}
                                disabled={processing || !acceptedPolicies}
                                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/20 transition hover:scale-[1.02] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-3 text-base"
                            >
                                {processing ? (
                                    <>
                                        <FiRefreshCw className="animate-spin" />
                                        <span>Procesando pago...</span>
                                    </>
                                ) : (
                                    <>
                                        <FiCreditCard size={20} />
                                        <span>Pagar ${domainItem.price} USD — Registrar Dominio</span>
                                    </>
                                )}
                            </button>

                            <p className="text-center text-[11px] text-slate-400">
                                Pago seguro con cifrado SSL 256 bits. El dominio se activa en segundos.
                            </p>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
