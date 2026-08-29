import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../services/api';
import Swal from 'sweetalert2';

export default function CatalogReviews() {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedFilter, setSelectedFilter] = useState('all');

    const fetchReviews = async (status = selectedFilter) => {
        setLoading(true);
        try {
            const url = status && status !== 'all' 
                ? `superadmin/catalogs-reviews?status=${status}` 
                : 'superadmin/catalogs-reviews';
            const resp = await apiFetch(url);
            if (resp.success) {
                setReviews(resp.data);
            }
        } catch (error) {
            console.error("Error fetching reviews:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews(selectedFilter);
    }, [selectedFilter]);

    const handleApprove = async (id) => {
        const result = await Swal.fire({
            title: '¿Aprobar catálogo?',
            text: 'El catálogo pasará a estar publicado y será visible.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, aprobar',
            cancelButtonText: 'Cancelar'
        });

        if (result.isConfirmed) {
            try {
                const resp = await apiFetch(`superadmin/catalogs-reviews/${id}/approve`, { method: 'POST' });
                if (resp.success) {
                    Swal.fire('¡Aprobado!', 'El catálogo ha sido publicado.', 'success');
                    fetchReviews();
                }
            } catch (error) {
                Swal.fire('Error', 'No se pudo aprobar el catálogo.', 'error');
            }
        }
    };

    const handleCorrection = async (id) => {
        const result = await Swal.fire({
            title: 'Solicitar correcciones',
            input: 'textarea',
            inputLabel: 'Motivo / Correcciones requeridas',
            inputPlaceholder: 'Escribe aquí qué debe corregir el usuario...',
            inputAttributes: {
                'aria-label': 'Motivo / Correcciones requeridas'
            },
            showCancelButton: true,
            confirmButtonText: 'Enviar al cliente',
            cancelButtonText: 'Cancelar',
            preConfirm: (text) => {
                if (!text) {
                    Swal.showValidationMessage('Debes escribir un motivo');
                }
                return text;
            }
        });

        if (result.isConfirmed) {
            try {
                const resp = await apiFetch(`superadmin/catalogs-reviews/${id}/correction`, { 
                    method: 'POST',
                    body: JSON.stringify({ comments: result.value })
                });
                if (resp.success) {
                    Swal.fire('Enviado', 'Se ha notificado al cliente.', 'success');
                    fetchReviews();
                }
            } catch (error) {
                Swal.fire('Error', 'No se pudo enviar la solicitud.', 'error');
            }
        }
    };

    const handleReject = async (id) => {
        const result = await Swal.fire({
            title: 'Rechazar catálogo',
            input: 'textarea',
            inputLabel: 'Motivo del rechazo',
            inputPlaceholder: 'Escribe el motivo del rechazo...',
            showCancelButton: true,
            confirmButtonText: 'Rechazar definitivamente',
            confirmButtonColor: '#d33',
            cancelButtonText: 'Cancelar',
            preConfirm: (text) => {
                if (!text) {
                    Swal.showValidationMessage('Debes escribir un motivo');
                }
                return text;
            }
        });

        if (result.isConfirmed) {
            try {
                const resp = await apiFetch(`superadmin/catalogs-reviews/${id}/reject`, { 
                    method: 'POST',
                    body: JSON.stringify({ comments: result.value })
                });
                if (resp.success) {
                    Swal.fire('Rechazado', 'El catálogo ha sido rechazado.', 'success');
                    fetchReviews();
                }
            } catch (error) {
                Swal.fire('Error', 'No se pudo rechazar el catálogo.', 'error');
            }
        }
    };

    const getStatusBadge = (status) => {
        switch(status) {
            case 'pending_review':
                return <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-xs font-bold">En Revisión</span>;
            case 'needs_correction':
                return <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-xs font-bold">Correcciones</span>;
            case 'rejected':
                return <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-bold">Rechazado</span>;
            case 'approved':
                return <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-bold">Aprobado</span>;
            default:
                return <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-xs font-bold">{status}</span>;
        }
    };

    return (
        <div>
            <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Solicitudes de Catálogos</h1>
                    <p className="text-gray-500 mt-1">Revisa, aprueba o rechaza los catálogos antes de que sean públicos.</p>
                </div>
                
                {/* Filter Tabs */}
                <div className="flex flex-wrap gap-2 bg-gray-100 p-1 rounded-xl">
                    {[
                        { id: 'all', label: 'Todos' },
                        { id: 'pending_review', label: 'Pendientes' },
                        { id: 'needs_correction', label: 'Correcciones' },
                        { id: 'approved', label: 'Aprobados' },
                        { id: 'rejected', label: 'Rechazados' }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setSelectedFilter(tab.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                                selectedFilter === tab.id
                                    ? 'bg-white text-gray-900 shadow-xs'
                                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/60'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-gray-500 font-medium">Cargando revisiones...</div>
                ) : reviews.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                        No hay solicitudes en este estado.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Catálogo</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Cliente</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Estado</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Fecha</th>
                                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {reviews.map((catalog) => (
                                    <tr key={catalog.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-gray-900">{catalog.name || 'Sin título'}</div>
                                            <div className="text-sm text-gray-500 font-mono mt-1">
                                                {catalog.subdomain ? `${catalog.subdomain}.nicaspotni.com` : 'Sin subdominio'}
                                            </div>
                                            <a 
                                                href={`/catalogs/${catalog.id}`} 
                                                target="_blank" 
                                                rel="noreferrer"
                                                className="text-blue-600 text-xs font-medium hover:underline mt-2 inline-block"
                                            >
                                                Ver Catálogo (Vista Previa)
                                            </a>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-gray-900">{catalog.user_name}</div>
                                            <div className="text-sm text-gray-500">{catalog.user_email}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {getStatusBadge(catalog.review_status)}
                                            {catalog.review_comments && (
                                                <div className="text-xs text-gray-500 mt-2 max-w-xs break-words">
                                                    <strong>Motivo:</strong> {catalog.review_comments}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                                            {new Date(catalog.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right space-y-2 whitespace-nowrap">
                                            {catalog.review_status !== 'rejected' && (
                                                <>
                                                    <button 
                                                        onClick={() => handleApprove(catalog.id)}
                                                        className="block w-full text-center bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 font-bold py-1.5 px-3 rounded-lg text-sm transition-colors"
                                                    >
                                                        Aprobar
                                                    </button>
                                                    <button 
                                                        onClick={() => handleCorrection(catalog.id)}
                                                        className="block w-full text-center bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100 font-bold py-1.5 px-3 rounded-lg text-sm transition-colors"
                                                    >
                                                        Solicitar Corrección
                                                    </button>
                                                </>
                                            )}
                                            <button 
                                                onClick={() => handleReject(catalog.id)}
                                                className="block w-full text-center bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 font-bold py-1.5 px-3 rounded-lg text-sm transition-colors"
                                            >
                                                Rechazar
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
