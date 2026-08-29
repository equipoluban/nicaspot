import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../services/api';
import { toast } from 'react-toastify';

export default function PaymentMethodsSection() {
    const [methods, setMethods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [saving, setSaving] = useState(false);

    // Formulario de nueva tarjeta
    const [formData, setFormData] = useState({
        cardNumber: '',
        cardholderName: '',
        expDate: '',
        cvv: '',
        isDefault: false
    });

    useEffect(() => {
        loadPaymentMethods();
    }, []);

    const loadPaymentMethods = async () => {
        setLoading(true);
        try {
            const res = await apiFetch('payment-methods');
            if (res.success) {
                setMethods(res.data || []);
            }
        } catch (error) {
            console.error('Error cargando métodos de pago:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSetDefault = async (id) => {
        try {
            const res = await apiFetch(`payment-methods/${id}/default`, 'PUT');
            if (res.success) {
                toast.success('Tarjeta establecida como predeterminada.');
                loadPaymentMethods();
            } else {
                toast.error(res.message || 'Error al actualizar.');
            }
        } catch (error) {
            toast.error('Error de conexión.');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('¿Deseas eliminar esta tarjeta de tus métodos de pago guardados?')) return;

        try {
            const res = await apiFetch(`payment-methods/${id}`, 'DELETE');
            if (res.success) {
                toast.success('Tarjeta eliminada correctamente.');
                loadPaymentMethods();
            } else {
                toast.error(res.message || 'Error al eliminar.');
            }
        } catch (error) {
            toast.error('Error de conexión.');
        }
    };

    const handleCardNumberChange = (e) => {
        let val = e.target.value.replace(/\D/g, '').slice(0, 16);
        let formatted = val.match(/.{1,4}/g)?.join(' ') || val;
        setFormData({ ...formData, cardNumber: formatted });
    };

    const handleExpDateChange = (e) => {
        let val = e.target.value.replace(/\D/g, '').slice(0, 4);
        if (val.length >= 2) {
            val = val.slice(0, 2) + ' / ' + val.slice(2);
        }
        setFormData({ ...formData, expDate: val });
    };

    const detectBrand = (num) => {
        const cleaned = num.replace(/\D/g, '');
        if (/^4/.test(cleaned)) return 'Visa';
        if (/^5[1-5]/.test(cleaned) || /^2[2-7]/.test(cleaned)) return 'Mastercard';
        if (/^3[47]/.test(cleaned)) return 'American Express';
        if (/^6(?:011|5)/.test(cleaned)) return 'Discover';
        return 'Tarjeta';
    };

    const handleAddCardSubmit = async (e) => {
        e.preventDefault();
        const cleanedNumber = formData.cardNumber.replace(/\D/g, '');
        if (cleanedNumber.length < 13) {
            toast.error('El número de tarjeta no es válido.');
            return;
        }

        const expParts = formData.expDate.split('/').map(s => s.trim());
        if (expParts.length < 2 || !expParts[0] || !expParts[1]) {
            toast.error('Ingresa la fecha de expiración en formato MM / AA.');
            return;
        }

        const month = parseInt(expParts[0], 10);
        const year = parseInt(expParts[1], 10);

        if (month < 1 || month > 12) {
            toast.error('Mes de expiración inválido.');
            return;
        }

        setSaving(true);
        try {
            const res = await apiFetch('payment-methods', 'POST', {
                cardNumber: cleanedNumber,
                cardholderName: formData.cardholderName,
                expMonth: month,
                expYear: year,
                cvv: formData.cvv,
                isDefault: formData.isDefault
            });

            if (res.success) {
                toast.success('¡Tarjeta agregada con éxito!');
                setIsAddModalOpen(false);
                setFormData({
                    cardNumber: '',
                    cardholderName: '',
                    expDate: '',
                    cvv: '',
                    isDefault: false
                });
                loadPaymentMethods();
            } else {
                toast.error(res.message || 'Error al guardar tarjeta.');
            }
        } catch (error) {
            toast.error('Error de servidor al guardar la tarjeta.');
        } finally {
            setSaving(false);
        }
    };

    const detectedBrand = detectBrand(formData.cardNumber);

    return (
        <div className="bg-surface-container-lowest rounded-[32px] shadow-sm border border-outline-variant/30 overflow-hidden">
            {/* Header */}
            <div className="p-6 md:p-8 border-b border-outline-variant/20 bg-surface-container-low/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-headline-sm font-bold text-on-surface flex items-center gap-3">
                        <span className="material-symbols-outlined text-primary text-[28px]">credit_card</span>
                        Métodos de Pago y Tarjetas
                    </h2>
                    <p className="text-body-md text-on-surface-variant mt-1">
                        Gestiona las tarjetas vinculadas para renovaciones automáticas y cobros recurrentes de tu suscripción.
                    </p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="bg-primary text-on-primary hover:bg-primary/90 px-6 py-3 rounded-full font-label-md font-bold transition-transform hover:scale-105 active:scale-95 flex items-center gap-2 shadow-sm whitespace-nowrap"
                >
                    <span className="material-symbols-outlined text-[20px]">add</span>
                    Agregar Tarjeta
                </button>
            </div>

            {/* Listado de Tarjetas */}
            <div className="p-6 md:p-8">
                {loading ? (
                    <div className="p-12 text-center text-on-surface-variant flex flex-col items-center justify-center">
                        <span className="material-symbols-outlined text-[42px] animate-spin mb-3 text-primary">sync</span>
                        <span className="font-label-md">Cargando métodos de pago...</span>
                    </div>
                ) : methods.length === 0 ? (
                    <div className="text-center py-12 px-4 border-2 border-dashed border-outline-variant/40 rounded-3xl bg-surface-container-low/20">
                        <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                            <span className="material-symbols-outlined text-[32px]">credit_card_off</span>
                        </div>
                        <h3 className="text-title-lg font-bold text-on-surface mb-2">No tienes tarjetas guardadas</h3>
                        <p className="text-body-md text-on-surface-variant max-w-md mx-auto mb-6">
                            Agrega una tarjeta de débito o crédito para que tus renovaciones de catálogo se procesen de forma rápida y continua.
                        </p>
                        <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="bg-primary text-on-primary px-6 py-2.5 rounded-full font-bold text-label-md hover:bg-primary/90 transition-all shadow-sm"
                        >
                            Agregar mi primera tarjeta
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {methods.map((method) => (
                            <div
                                key={method.id}
                                className={`relative rounded-3xl p-6 transition-all duration-300 flex flex-col justify-between overflow-hidden ${
                                    method.is_default
                                        ? 'bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white shadow-xl ring-2 ring-primary'
                                        : 'bg-surface-container-low text-on-surface border border-outline-variant/30 hover:border-outline-variant/80 shadow-sm'
                                }`}
                                style={{ minHeight: '210px' }}
                            >
                                {/* Fondo decorativo / Chip */}
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-9 h-7 rounded bg-amber-400/80 border border-amber-300 flex items-center justify-center">
                                            <div className="w-6 h-4 border-t border-b border-amber-600/60 grid grid-cols-2 gap-1"></div>
                                        </div>
                                        <span className="material-symbols-outlined text-[18px] opacity-60">contactless</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {method.is_default ? (
                                            <span className="text-[10px] uppercase font-bold tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2.5 py-1 rounded-full flex items-center gap-1">
                                                <span className="material-symbols-outlined text-[12px]">check_circle</span>
                                                Predeterminada
                                            </span>
                                        ) : null}
                                        <span className="font-bold text-title-md tracking-wider">
                                            {method.card_brand}
                                        </span>
                                    </div>
                                </div>

                                {/* Número de Tarjeta */}
                                <div className="my-2 font-mono text-[18px] md:text-[20px] tracking-widest flex items-center gap-3">
                                    <span>••••</span>
                                    <span>••••</span>
                                    <span>••••</span>
                                    <span className="font-bold">{method.last4}</span>
                                </div>

                                {/* Titular y Expiración */}
                                <div className="flex items-end justify-between mt-4 pt-3 border-t border-white/10 text-xs">
                                    <div>
                                        <span className="block opacity-60 text-[10px] uppercase tracking-wider">Titular</span>
                                        <span className="font-bold uppercase tracking-wider truncate max-w-[140px] block">
                                            {method.cardholder_name}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="block opacity-60 text-[10px] uppercase tracking-wider text-right">Vence</span>
                                        <span className="font-bold tracking-wider font-mono">
                                            {String(method.exp_month).padStart(2, '0')}/{String(method.exp_year).slice(-2)}
                                        </span>
                                    </div>
                                </div>

                                {/* Acciones */}
                                <div className="mt-4 pt-3 border-t border-outline-variant/10 flex items-center justify-between gap-2">
                                    {!method.is_default ? (
                                        <button
                                            onClick={() => handleSetDefault(method.id)}
                                            className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
                                        >
                                            <span className="material-symbols-outlined text-[14px]">star</span>
                                            Hacer Principal
                                        </button>
                                    ) : (
                                        <span className="text-xs opacity-60 font-medium">Usada para cobro recurrente</span>
                                    )}
                                    <button
                                        onClick={() => handleDelete(method.id)}
                                        className="text-xs font-bold text-error hover:text-error/80 p-1.5 rounded-lg hover:bg-error/10 transition-colors flex items-center gap-1 ml-auto"
                                        title="Eliminar tarjeta"
                                    >
                                        <span className="material-symbols-outlined text-[16px]">delete</span>
                                        Eliminar
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Modal Agregar Tarjeta */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-scrim/60 backdrop-blur-sm animate-fadeIn">
                    <div className="bg-surface rounded-[28px] max-w-md w-full shadow-2xl border border-outline-variant/30 overflow-hidden">
                        <div className="p-6 border-b border-outline-variant/20 flex items-center justify-between bg-surface-container-low">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                                    <span className="material-symbols-outlined">add_card</span>
                                </div>
                                <div>
                                    <h3 className="text-title-lg font-bold text-on-surface">Nueva Tarjeta</h3>
                                    <p className="text-body-sm text-on-surface-variant">Conexión cifrada PCI-DSS</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsAddModalOpen(false)}
                                className="w-8 h-8 rounded-full bg-surface-container-high hover:bg-surface-container-highest text-on-surface flex items-center justify-center"
                            >
                                <span className="material-symbols-outlined text-[18px]">close</span>
                            </button>
                        </div>

                        <form onSubmit={handleAddCardSubmit} className="p-6 space-y-4">
                            {/* Número de Tarjeta */}
                            <div>
                                <label className="block text-label-md font-bold text-on-surface mb-1">
                                    Número de Tarjeta
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        required
                                        placeholder="4000 1234 5678 9010"
                                        value={formData.cardNumber}
                                        onChange={handleCardNumberChange}
                                        className="w-full px-4 py-3 rounded-2xl bg-surface-container-low border border-outline-variant/40 focus:border-primary focus:outline-none text-on-surface font-mono tracking-wider text-body-lg"
                                    />
                                    <span className="absolute right-3.5 top-3 text-xs font-bold px-2 py-1 bg-surface-container-high text-primary rounded-md uppercase">
                                        {detectedBrand}
                                    </span>
                                </div>
                            </div>

                            {/* Titular */}
                            <div>
                                <label className="block text-label-md font-bold text-on-surface mb-1">
                                    Nombre del Titular (como aparece en la tarjeta)
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="JUAN PEREZ"
                                    value={formData.cardholderName}
                                    onChange={(e) => setFormData({ ...formData, cardholderName: e.target.value.toUpperCase() })}
                                    className="w-full px-4 py-3 rounded-2xl bg-surface-container-low border border-outline-variant/40 focus:border-primary focus:outline-none text-on-surface uppercase text-body-md"
                                />
                            </div>

                            {/* Vencimiento y CVV */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-label-md font-bold text-on-surface mb-1">
                                        Vence (MM / AA)
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="12 / 28"
                                        value={formData.expDate}
                                        onChange={handleExpDateChange}
                                        className="w-full px-4 py-3 rounded-2xl bg-surface-container-low border border-outline-variant/40 focus:border-primary focus:outline-none text-on-surface font-mono text-center text-body-lg"
                                    />
                                </div>
                                <div>
                                    <label className="block text-label-md font-bold text-on-surface mb-1">
                                        CVV / CVC
                                    </label>
                                    <input
                                        type="password"
                                        required
                                        maxLength={4}
                                        placeholder="123"
                                        value={formData.cvv}
                                        onChange={(e) => setFormData({ ...formData, cvv: e.target.value.replace(/\D/g, '') })}
                                        className="w-full px-4 py-3 rounded-2xl bg-surface-container-low border border-outline-variant/40 focus:border-primary focus:outline-none text-on-surface font-mono text-center text-body-lg"
                                    />
                                </div>
                            </div>

                            {/* Checkbox Default */}
                            <label className="flex items-center gap-3 pt-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formData.isDefault}
                                    onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                                    className="w-5 h-5 rounded text-primary focus:ring-primary accent-primary"
                                />
                                <span className="text-body-sm font-medium text-on-surface">
                                    Establecer como tarjeta principal para renovaciones
                                </span>
                            </label>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="flex-1 py-3 px-4 rounded-full bg-surface-container-high text-on-surface font-bold text-label-md hover:bg-surface-container-highest transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex-1 py-3 px-4 rounded-full bg-primary text-on-primary font-bold text-label-md hover:bg-primary/90 transition-transform active:scale-95 shadow-sm disabled:opacity-60 flex items-center justify-center gap-2"
                                >
                                    {saving ? (
                                        <>
                                            <span className="material-symbols-outlined text-[18px] animate-spin">sync</span>
                                            Guardando...
                                        </>
                                    ) : (
                                        'Guardar Tarjeta'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
