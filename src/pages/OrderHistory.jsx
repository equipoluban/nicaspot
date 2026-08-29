import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiEye, FiClock, FiCheck, FiTruck, FiBox, FiXCircle } from 'react-icons/fi';

const statusConfig = {
    pending: { label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800', icon: <FiClock className="mr-1" /> },
    confirmed: { label: 'Confirmado', color: 'bg-blue-100 text-blue-800', icon: <FiCheck className="mr-1" /> },
    processing: { label: 'Procesando', color: 'bg-indigo-100 text-indigo-800', icon: <FiBox className="mr-1" /> },
    shipped: { label: 'Enviado', color: 'bg-purple-100 text-purple-800', icon: <FiTruck className="mr-1" /> },
    delivered: { label: 'Entregado', color: 'bg-green-100 text-green-800', icon: <FiCheck className="mr-1" /> },
    cancelled: { label: 'Cancelado', color: 'bg-red-100 text-red-800', icon: <FiXCircle className="mr-1" /> }
};

const OrderHistory = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const resp = await apiFetch('orders');
                if (resp.success) {
                    setOrders(resp.data);
                } else {
                    toast.error('Error al cargar pedidos');
                }
            } catch (error) {
                console.error('Error:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen p-margin-mobile md:p-margin-desktop bg-background">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <div className="w-48 h-8 bg-gray-200 animate-pulse rounded mb-2"></div>
                        <div className="w-64 h-4 bg-gray-200 animate-pulse rounded"></div>
                    </div>
                </div>

                <div className="bg-surface-container-lowest rounded-[24px] shadow-sm border border-outline-variant/30 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-surface-container-low border-b border-outline-variant/20 text-on-surface-variant">
                                    <th className="p-6"><div className="h-4 bg-gray-200 animate-pulse rounded w-16"></div></th>
                                    <th className="p-6"><div className="h-4 bg-gray-200 animate-pulse rounded w-24"></div></th>
                                    <th className="p-6"><div className="h-4 bg-gray-200 animate-pulse rounded w-32"></div></th>
                                    <th className="p-6"><div className="h-4 bg-gray-200 animate-pulse rounded w-24"></div></th>
                                    <th className="p-6"><div className="h-4 bg-gray-200 animate-pulse rounded w-20"></div></th>
                                    <th className="p-6 text-center"><div className="h-4 bg-gray-200 animate-pulse rounded w-16 mx-auto"></div></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-outline-variant/10">
                                {[1, 2, 3, 4, 5].map((n) => (
                                    <tr key={`skel-${n}`}>
                                        <td className="p-6"><div className="h-5 bg-gray-200 animate-pulse rounded w-16"></div></td>
                                        <td className="p-6"><div className="h-4 bg-gray-200 animate-pulse rounded w-20"></div></td>
                                        <td className="p-6">
                                            <div className="h-5 bg-gray-200 animate-pulse rounded w-32 mb-2"></div>
                                            <div className="h-3 bg-gray-200 animate-pulse rounded w-24"></div>
                                        </td>
                                        <td className="p-6"><div className="h-8 bg-gray-200 animate-pulse rounded-full w-24"></div></td>
                                        <td className="p-6"><div className="h-5 bg-gray-200 animate-pulse rounded w-20"></div></td>
                                        <td className="p-6 text-center">
                                            <div className="flex justify-center gap-2">
                                                <div className="w-8 h-8 bg-gray-200 animate-pulse rounded-full"></div>
                                                <div className="w-8 h-8 bg-gray-200 animate-pulse rounded-full"></div>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-margin-mobile md:p-margin-desktop bg-background">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-headline-lg font-bold text-on-surface">Gestión de Pedidos</h1>
                    <p className="text-body-md text-on-surface-variant mt-1">Historial y seguimiento de órdenes</p>
                </div>
            </div>

            <div className="bg-surface-container-lowest rounded-[24px] shadow-sm border border-outline-variant/30 overflow-hidden">
                <div className="overflow-x-auto custom-scrollbar">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-surface-container-low border-b border-outline-variant/20 text-on-surface-variant font-label-md">
                                <th className="p-6 font-bold whitespace-nowrap">Orden</th>
                                <th className="p-6 font-bold whitespace-nowrap">Fecha</th>
                                <th className="p-6 font-bold whitespace-nowrap">Cliente</th>
                                <th className="p-6 font-bold whitespace-nowrap">Estado</th>
                                <th className="p-6 font-bold whitespace-nowrap">Total</th>
                                <th className="p-6 font-bold text-center whitespace-nowrap">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-outline-variant/10">
                            {orders.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-12 text-center text-on-surface-variant">
                                        <div className="flex flex-col items-center justify-center">
                                            <span className="material-symbols-outlined text-[48px] opacity-50 mb-4">inbox</span>
                                            <p className="text-body-lg">No hay pedidos registrados.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                orders.map((order) => {
                                    const status = statusConfig[order.status] || statusConfig.pending;
                                    return (
                                        <tr key={order.id} className="hover:bg-surface-container-low/50 transition-colors group">
                                            <td className="p-6 font-bold text-primary">
                                                #{order.order_number}
                                            </td>
                                            <td className="p-6 text-body-sm text-on-surface-variant">
                                                {new Date(order.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="p-6">
                                                <div className="font-label-md font-bold text-on-surface">{order.customer_name}</div>
                                                <div className="text-body-sm text-on-surface-variant mt-1">{order.customer_phone}</div>
                                            </td>
                                            <td className="p-6">
                                                <span className={`inline-flex items-center px-3 py-1.5 rounded-full font-label-sm font-bold ${status.color}`}>
                                                    {status.icon}
                                                    {status.label}
                                                </span>
                                            </td>
                                            <td className="p-6 font-headline-sm font-bold text-on-surface">
                                                ${parseFloat(order.total).toFixed(2)}
                                            </td>
                                            <td className="p-6 text-center">
                                                <Link 
                                                    to={`/order/${order.id}`}
                                                    className="inline-flex items-center justify-center w-10 h-10 text-on-surface-variant bg-surface-container-low group-hover:bg-primary group-hover:text-on-primary rounded-full transition-colors"
                                                    title="Ver Detalles"
                                                >
                                                    <FiEye className="w-5 h-5" />
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default OrderHistory;
