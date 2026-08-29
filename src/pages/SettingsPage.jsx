import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import toast from 'react-hot-toast';
import { FiSave, FiSettings, FiPhone, FiDollarSign } from 'react-icons/fi';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';

const SettingsPage = () => {
    const [settings, setSettings] = useState({
        store: { phone: '', email: '', address: '', currency: 'C$', currency_symbol: 'C$' },
        whatsapp: { enabled: true, default_message: '' },
        stock: { show_in_stock: true, allow_backorder: false }
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const { logout } = useAuth();

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const resp = await apiFetch('settings');
                if (resp.success) {
                    setSettings(resp.data);
                } else {
                    toast.error('Error al cargar configuraciones');
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchSettings();
    }, []);

    const handleChange = (section, field, value) => {
        setSettings(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [field]: value
            }
        }));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const resp = await apiFetch('settings', {
                method: 'PUT',
                body: JSON.stringify(settings)
            });
            if (resp.success) {
                toast.success('Configuraciones guardadas');
            } else {
                toast.error('Error al guardar configuraciones');
            }
        } catch (error) {
            console.error('Error saving settings:', error);
            toast.error('Hubo un error de conexión');
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteAccount = async () => {
        const result = await Swal.fire({
            title: '¿Estás completamente seguro?',
            text: 'Tu cuenta se programará para ser eliminada en 7 días. Durante este tiempo puedes arrepentirte simplemente volviendo a iniciar sesión. Cualquier pago recurrente activo será cancelado de inmediato.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, eliminar mi cuenta',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                const resp = await apiFetch('users/me/schedule-deletion', { method: 'POST' });
                if (resp.success) {
                    await Swal.fire(
                        'Programada',
                        'Tu cuenta ha sido programada para eliminación. Tu sesión se cerrará ahora.',
                        'success'
                    );
                    logout();
                } else {
                    toast.error(resp.message || 'Error al intentar programar la eliminación');
                }
            } catch (error) {
                console.error(error);
                toast.error('Error de conexión al servidor');
            }
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen p-margin-mobile md:p-margin-desktop bg-background">
                <div className="max-w-4xl mx-auto">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                        <div>
                            <div className="h-8 bg-gray-200 animate-pulse rounded w-48 mb-2"></div>
                            <div className="h-4 bg-gray-200 animate-pulse rounded w-64"></div>
                        </div>
                        <div className="h-10 bg-gray-200 animate-pulse rounded-full w-32"></div>
                    </div>
                    <div className="space-y-6">
                        {[1, 2, 3].map(n => (
                            <div key={`skel-${n}`} className="bg-surface-container-lowest rounded-[24px] shadow-sm border border-outline-variant/30 overflow-hidden">
                                <div className="p-6 border-b border-outline-variant/20 flex items-center gap-4">
                                    <div className="w-12 h-12 bg-gray-200 animate-pulse rounded-full"></div>
                                    <div>
                                        <div className="h-6 bg-gray-200 animate-pulse rounded w-40 mb-2"></div>
                                        <div className="h-4 bg-gray-200 animate-pulse rounded w-56"></div>
                                    </div>
                                </div>
                                <div className="p-6 space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <div className="h-4 bg-gray-200 animate-pulse rounded w-24 mb-2"></div>
                                            <div className="h-12 bg-gray-200 animate-pulse rounded-xl w-full"></div>
                                        </div>
                                        <div>
                                            <div className="h-4 bg-gray-200 animate-pulse rounded w-24 mb-2"></div>
                                            <div className="h-12 bg-gray-200 animate-pulse rounded-xl w-full"></div>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="h-4 bg-gray-200 animate-pulse rounded w-24 mb-2"></div>
                                        <div className="h-12 bg-gray-200 animate-pulse rounded-xl w-full"></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-margin-mobile md:p-margin-desktop bg-background">
            <div className="max-w-4xl mx-auto">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-display-sm font-bold text-on-surface flex items-center gap-3">
                            Configuraciones
                        </h1>
                        <p className="text-body-lg text-on-surface-variant mt-1">Gestiona los ajustes generales de tu tienda</p>
                    </div>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className={`flex items-center justify-center gap-2 px-6 py-3 rounded-full font-label-md font-bold transition-all shadow-sm ${saving ? 'bg-surface-container-high text-on-surface-variant cursor-not-allowed' : 'bg-primary text-on-primary hover:bg-primary/90 hover:scale-[1.02]'}`}
                    >
                        <FiSave className="text-[20px]" />
                        {saving ? 'Guardando...' : 'Guardar Cambios'}
                    </button>
                </div>

                <div className="space-y-6">
                    {/* Tienda */}
                    <div className="bg-surface-container-lowest rounded-[32px] shadow-sm border border-outline-variant/30 p-8">
                        <h2 className="text-headline-sm font-bold text-on-surface mb-6 flex items-center"><FiSettings className="text-primary mr-3 text-[24px]" /> Datos Generales</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-label-sm font-bold text-on-surface-variant uppercase tracking-wide mb-2 flex items-center gap-1">
                                    <FiDollarSign className="text-primary" /> Moneda
                                </label>
                                <select
                                    value={settings.store.currency}
                                    onChange={(e) => {
                                        handleChange('store', 'currency', e.target.value);
                                        handleChange('store', 'currency_symbol', e.target.value === 'USD' ? '$' : 'C$');
                                    }}
                                    className="w-full p-4 border border-outline-variant/30 rounded-[16px] outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-surface-container-low text-on-surface font-body-lg transition-all appearance-none cursor-pointer"
                                >
                                    <option value="C$">NIO (C$)</option>
                                    <option value="USD">USD ($)</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* WhatsApp & Stock */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-surface-container-lowest rounded-[32px] shadow-sm border border-outline-variant/30 p-8">
                            <h2 className="text-headline-sm font-bold text-on-surface mb-6">WhatsApp</h2>
                            <div className="space-y-6">
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <div className="relative">
                                        <input 
                                            type="checkbox" 
                                            checked={settings.whatsapp.enabled}
                                            onChange={(e) => handleChange('whatsapp', 'enabled', e.target.checked)}
                                            className="sr-only"
                                        />
                                        <div className={`block w-14 h-8 rounded-full transition-colors ${settings.whatsapp.enabled ? 'bg-primary' : 'bg-surface-container-high'}`}></div>
                                        <div className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${settings.whatsapp.enabled ? 'transform translate-x-6' : ''}`}></div>
                                    </div>
                                    <span className="text-label-lg font-bold text-on-surface group-hover:text-primary transition-colors">Habilitar checkout</span>
                                </label>
                                <div>
                                    <label className="block text-label-sm font-bold text-on-surface-variant uppercase tracking-wide mb-2">Mensaje por defecto</label>
                                    <textarea 
                                        value={settings.whatsapp.default_message}
                                        onChange={(e) => handleChange('whatsapp', 'default_message', e.target.value)}
                                        className="w-full p-4 border border-outline-variant/30 rounded-[16px] outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-surface-container-low text-on-surface font-body-lg transition-all h-32 resize-none custom-scrollbar"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="bg-surface-container-lowest rounded-[32px] shadow-sm border border-outline-variant/30 p-8">
                            <h2 className="text-headline-sm font-bold text-on-surface mb-6">Stock y Pedidos</h2>
                            <div className="space-y-6">
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <div className="relative">
                                        <input 
                                            type="checkbox" 
                                            checked={settings.stock.show_in_stock}
                                            onChange={(e) => handleChange('stock', 'show_in_stock', e.target.checked)}
                                            className="sr-only"
                                        />
                                        <div className={`block w-14 h-8 rounded-full transition-colors ${settings.stock.show_in_stock ? 'bg-primary' : 'bg-surface-container-high'}`}></div>
                                        <div className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${settings.stock.show_in_stock ? 'transform translate-x-6' : ''}`}></div>
                                    </div>
                                    <span className="text-label-lg font-bold text-on-surface group-hover:text-primary transition-colors">Mostrar etiquetas de stock</span>
                                </label>
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <div className="relative">
                                        <input 
                                            type="checkbox" 
                                            checked={settings.stock.allow_backorder}
                                            onChange={(e) => handleChange('stock', 'allow_backorder', e.target.checked)}
                                            className="sr-only"
                                        />
                                        <div className={`block w-14 h-8 rounded-full transition-colors ${settings.stock.allow_backorder ? 'bg-primary' : 'bg-surface-container-high'}`}></div>
                                        <div className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${settings.stock.allow_backorder ? 'transform translate-x-6' : ''}`}></div>
                                    </div>
                                    <span className="text-label-lg font-bold text-on-surface group-hover:text-primary transition-colors">Permitir pedidos sin stock</span>
                                </label>
                            </div>
                        </div>
                        
                        {/* ZONA DE PELIGRO */}
                        <div className="bg-error-container/20 rounded-[32px] shadow-sm border border-error/30 p-8 mt-12">
                            <h2 className="text-headline-sm font-bold text-error flex items-center mb-2">
                                <span className="material-symbols-outlined mr-2">warning</span>
                                Zona de Peligro
                            </h2>
                            <p className="text-body-lg text-on-surface-variant mb-6">
                                Al eliminar tu cuenta perderás acceso a todos tus catálogos. 
                                La eliminación se hará efectiva en 7 días. Si cambias de opinión, 
                                puedes cancelar el proceso volviendo a iniciar sesión antes de ese plazo.
                            </p>
                            <button 
                                onClick={handleDeleteAccount}
                                className="bg-error text-on-error hover:bg-error/90 px-6 py-3 rounded-full font-label-md font-bold transition-transform hover:scale-[1.02] shadow-sm flex items-center gap-2"
                            >
                                <span className="material-symbols-outlined">delete_forever</span>
                                Eliminar Cuenta
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;
