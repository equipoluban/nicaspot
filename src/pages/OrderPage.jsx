import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiUser, FiMapPin, FiPhone, FiMail, FiBox } from 'react-icons/fi';

const statusConfig = {
    pending: { label: 'Pendiente', bg: 'bg-yellow-100', text: 'text-yellow-800' },
    confirmed: { label: 'Confirmado', bg: 'bg-blue-100', text: 'text-blue-800' },
    processing: { label: 'Procesando', bg: 'bg-indigo-100', text: 'text-indigo-800' },
    shipped: { label: 'Enviado', bg: 'bg-purple-100', text: 'text-purple-800' },
    delivered: { label: 'Entregado', bg: 'bg-green-100', text: 'text-green-800' },
    cancelled: { label: 'Cancelado', bg: 'bg-red-100', text: 'text-red-800' }
};

const OrderPage = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const resp = await apiFetch(`orders/${orderId}`);
                if (resp.success) {
                    // Procesar items que vienen como JSON string desde MySQL
                    const data = resp.data;
                    if (typeof data.items === 'string') {
                        data.items = JSON.parse(data.items);
                    }
                    setOrder(data);
                } else {
                    toast.error('Error al cargar pedido');
                    navigate('/orders');
                }
            } catch (error) {
                console.error('Error:', error);
                toast.error('Error del servidor');
            } finally {
                setLoading(false);
            }
        };

        fetchOrder();
    }, [orderId, navigate]);

    const handleStatusChange = async (newStatus) => {
        setUpdating(true);
        try {
            const resp = await apiFetch(`orders/${orderId}/status`, 'PUT', { status: newStatus });
            if (resp.success) {
                toast.success('Estado actualizado correctamente');
                setOrder({ ...order, status: newStatus });
            } else {
                toast.error(resp.message || 'Error al actualizar el estado');
            }
        } catch (error) {
            toast.error('Error del servidor al actualizar');
        } finally {
            setUpdating(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-[80vh] flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!order) return null;

    const currentStatus = statusConfig[order.status] || statusConfig.pending;

    return (
        <div className="min-h-screen p-margin-mobile md:p-margin-desktop bg-background">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <button 
                    onClick={() => navigate('/orders')}
                    className="w-10 h-10 rounded-full flex items-center justify-center bg-surface-container-low text-on-surface hover:bg-surface-container-high transition-colors"
                >
                    <FiArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-headline-lg font-bold text-on-surface flex items-center gap-3">
                        Pedido #{order.order_number}
                        <span className={`text-label-sm font-bold px-3 py-1.5 rounded-full ${currentStatus.bg} ${currentStatus.text}`}>
                            {currentStatus.label}
                        </span>
                    </h1>
                    <p className="text-body-md text-on-surface-variant mt-1">
                        Fecha: {new Date(order.created_at).toLocaleString()}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Columna Principal - Items */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-surface-container-lowest rounded-[24px] shadow-sm border border-outline-variant/30 overflow-hidden">
                        <div className="px-6 py-5 border-b border-outline-variant/20 bg-surface-container-low/30 flex justify-between items-center">
                            <h2 className="font-headline-sm font-bold text-on-surface flex items-center gap-2">
                                <span className="material-symbols-outlined text-[24px] text-primary">inventory_2</span> 
                                Productos ({order.items.length})
                            </h2>
                        </div>
                        <div className="divide-y divide-outline-variant/10">
                            {order.items.map((item, index) => (
                                <div key={index} className="px-6 py-5 flex justify-between items-center group hover:bg-surface-container-lowest transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 bg-surface-container-low rounded-[12px] flex-shrink-0 flex items-center justify-center text-outline text-xs overflow-hidden border border-outline-variant/20 shadow-sm group-hover:scale-105 transition-transform">
                                            {item.image_url ? <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" /> : <span className="material-symbols-outlined">image</span>}
                                        </div>
                                        <div>
                                            <p className="font-label-md font-bold text-on-surface">{item.name}</p>
                                            <p className="text-body-sm text-on-surface-variant mt-1">Cantidad: {item.quantity}</p>
                                        </div>
                                    </div>
                                    <div className="font-headline-sm font-bold text-on-surface">
                                        ${(item.price * item.quantity).toFixed(2)}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="px-6 py-5 bg-surface-container-low/30 border-t border-outline-variant/20">
                            <div className="flex justify-between items-center mb-3">
                                <span className="text-body-md text-on-surface-variant font-medium">Subtotal</span>
                                <span className="font-label-md font-bold text-on-surface">${parseFloat(order.subtotal).toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center text-headline-sm font-bold text-primary">
                                <span>Total</span>
                                <span>${parseFloat(order.total).toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Columna Lateral - Info & Acciones */}
                <div className="space-y-6">
                    {/* Cambiar Estado */}
                    <div className="bg-surface-container-lowest rounded-[24px] shadow-sm border border-outline-variant/30 p-6">
                        <h3 className="font-headline-sm font-bold text-on-surface mb-4">Actualizar Estado</h3>
                        <div className="relative">
                            <select
                                value={order.status}
                                onChange={(e) => handleStatusChange(e.target.value)}
                                disabled={updating || order.status === 'cancelled'}
                                className={`w-full p-3.5 border rounded-[16px] outline-none font-label-md appearance-none transition-all ${order.status === 'cancelled' ? 'bg-surface-container-low text-on-surface-variant border-transparent cursor-not-allowed' : 'bg-surface-container-lowest text-on-surface border-outline-variant/40 focus:border-primary focus:ring-1 focus:ring-primary'}`}
                            >
                                {Object.entries(statusConfig).map(([key, config]) => (
                                    <option key={key} value={key}>{config.label}</option>
                                ))}
                            </select>
                            <span className="material-symbols-outlined absolute right-4 top-4 text-on-surface-variant pointer-events-none">expand_more</span>
                        </div>
                        {order.status === 'cancelled' && (
                            <div className="mt-4 p-3 bg-error-container rounded-[12px] flex gap-2 items-start">
                                <span className="material-symbols-outlined text-[18px] text-on-error-container">error</span>
                                <p className="text-body-sm text-on-error-container font-medium">Los pedidos cancelados no pueden cambiar de estado.</p>
                            </div>
                        )}
                        {updating && <p className="text-label-sm font-bold text-primary mt-3 flex items-center gap-2"><span className="material-symbols-outlined text-[16px] animate-spin">sync</span> Actualizando...</p>}
                    </div>

                    {/* Cliente Info */}
                    <div className="bg-surface-container-lowest rounded-[24px] shadow-sm border border-outline-variant/30 p-6">
                        <h3 className="font-headline-sm font-bold text-on-surface mb-6">Información del Cliente</h3>
                        <div className="space-y-5">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center text-primary flex-shrink-0">
                                    <FiUser className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-label-sm font-bold text-on-surface-variant mb-1 uppercase tracking-wider">Nombre</p>
                                    <p className="font-label-md text-on-surface">{order.customer_name}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center text-primary flex-shrink-0">
                                    <FiPhone className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-label-sm font-bold text-on-surface-variant mb-1 uppercase tracking-wider">Teléfono (WhatsApp)</p>
                                    <a href={`https://wa.me/${order.customer_phone}`} target="_blank" rel="noreferrer" className="font-label-md text-primary hover:underline flex items-center gap-1">
                                        {order.customer_phone}
                                        <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                                    </a>
                                </div>
                            </div>
                            {order.customer_email && (
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center text-primary flex-shrink-0">
                                        <FiMail className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="font-label-sm font-bold text-on-surface-variant mb-1 uppercase tracking-wider">Email</p>
                                        <p className="font-label-md text-on-surface">{order.customer_email}</p>
                                    </div>
                                </div>
                            )}
                            {order.customer_address && (
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center text-primary flex-shrink-0">
                                        <FiMapPin className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="font-label-sm font-bold text-on-surface-variant mb-1 uppercase tracking-wider">Dirección</p>
                                        <p className="font-label-md text-on-surface leading-relaxed">{order.customer_address}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderPage;
