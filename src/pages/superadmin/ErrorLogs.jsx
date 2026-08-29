import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../services/api';

const SOURCE_COLORS = {
    frontend: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Frontend' },
    backend:  { bg: 'bg-red-100',  text: 'text-red-800',  label: 'Backend'  },
};

export default function ErrorLogs() {
    const [errors, setErrors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState(null);
    const [filter, setFilter] = useState('all'); // 'all' | 'frontend' | 'backend'

    useEffect(() => {
        apiFetch('superadmin/errors')
            .then(resp => {
                if (resp.success) setErrors(resp.data);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const filtered = filter === 'all' ? errors : errors.filter(e => e.source === filter);

    const formatDate = (dt) => new Date(dt).toLocaleString('es-NI', {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-gray-400"></div>
            </div>
        );
    }

    return (
        <div>
            <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                        <span className="material-symbols-outlined text-red-500">bug_report</span>
                        Errores de Sistema
                    </h1>
                    <p className="text-gray-500 mt-1">Últimos 100 errores registrados en la plataforma.</p>
                </div>

                <div className="flex gap-2">
                    {['all', 'frontend', 'backend'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-1.5 rounded-full text-sm font-bold transition-colors border ${
                                filter === f
                                    ? 'bg-gray-800 text-white border-gray-800'
                                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                            }`}
                        >
                            {f === 'all' ? 'Todos' : f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Stats bar */}
            <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                        <span className="material-symbols-outlined text-gray-500">error</span>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Total</p>
                        <p className="text-xl font-bold text-gray-900">{errors.length}</p>
                    </div>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <span className="material-symbols-outlined text-blue-600">web</span>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Frontend</p>
                        <p className="text-xl font-bold text-blue-700">{errors.filter(e => e.source === 'frontend').length}</p>
                    </div>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                        <span className="material-symbols-outlined text-red-600">dns</span>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Backend</p>
                        <p className="text-xl font-bold text-red-700">{errors.filter(e => e.source === 'backend').length}</p>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {filtered.length === 0 ? (
                    <div className="p-12 text-center text-gray-400">
                        <span className="material-symbols-outlined text-5xl mb-3 block">check_circle</span>
                        <p className="font-medium">¡Sin errores registrados!</p>
                        <p className="text-sm mt-1">El sistema está funcionando correctamente.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {filtered.map((err) => {
                            const colors = SOURCE_COLORS[err.source] || SOURCE_COLORS.backend;
                            const isExpanded = expandedId === err.id;
                            return (
                                <div key={err.id} className="hover:bg-gray-50 transition-colors">
                                    <button
                                        onClick={() => setExpandedId(isExpanded ? null : err.id)}
                                        className="w-full text-left px-6 py-4 flex items-start gap-4"
                                    >
                                        {/* Source Badge */}
                                        <span className={`mt-0.5 ${colors.bg} ${colors.text} px-2.5 py-0.5 rounded-full text-xs font-bold whitespace-nowrap`}>
                                            {colors.label}
                                        </span>

                                        {/* Main content */}
                                        <div className="flex-1 min-w-0">
                                            <p className="font-mono text-sm font-medium text-gray-900 truncate">
                                                {err.error_message}
                                            </p>
                                            <div className="flex flex-wrap gap-3 mt-1 text-xs text-gray-500">
                                                <span>{formatDate(err.created_at)}</span>
                                                {err.url && <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded">{err.url}</span>}
                                                {err.user_name && <span>Usuario: <strong>{err.user_name}</strong></span>}
                                            </div>
                                        </div>

                                        {/* Expand icon */}
                                        <span className={`material-symbols-outlined text-gray-400 transition-transform shrink-0 ${isExpanded ? 'rotate-180' : ''}`}>
                                            expand_more
                                        </span>
                                    </button>

                                    {/* Stacktrace expandable */}
                                    {isExpanded && (
                                        <div className="px-6 pb-5 ml-[88px]">
                                            {err.stack_trace ? (
                                                <pre className="bg-gray-900 text-green-400 font-mono text-xs rounded-xl p-4 overflow-x-auto max-h-64 whitespace-pre-wrap break-all">
                                                    {err.stack_trace}
                                                </pre>
                                            ) : (
                                                <p className="text-sm text-gray-400 italic">Sin stack trace disponible.</p>
                                            )}
                                            {err.user_email && (
                                                <p className="text-xs text-gray-500 mt-2">
                                                    Email del usuario: <span className="font-medium text-gray-700">{err.user_email}</span>
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
