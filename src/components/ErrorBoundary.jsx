// src/components/ErrorBoundary.jsx
import React, { Component } from 'react';
import { API_BASE_URL } from '../services/api';

/**
 * Sends a captured error to the backend for logging.
 * Uses a plain fetch so it works even if the apiFetch service has issues.
 */
const reportError = (error, info) => {
    try {
        fetch(`${API_BASE_URL}/public/log-error`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                error_message: error?.message || String(error),
                stack_trace: (error?.stack || '') + '\n\nComponent Stack:\n' + (info?.componentStack || ''),
                source: 'frontend',
                url: window.location.href,
            }),
        }).catch(() => {}); // Silent - don't crash trying to log a crash
    } catch (_) {}
};

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("ErrorBoundary caught an error:", error, errorInfo);
        // Report to backend asynchronously
        reportError(error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex justify-center items-center min-h-screen bg-gray-50">
                    <div className="text-center p-8 max-w-md mx-auto bg-white rounded-2xl shadow-md border border-red-100">
                        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                            <span className="material-symbols-outlined text-red-500 text-3xl">error</span>
                        </div>
                        <h1 className="text-2xl font-bold text-gray-800 mb-2">Algo salió mal</h1>
                        <p className="text-gray-500 mb-2">Lo sentimos, ocurrió un error inesperado.</p>
                        <p className="text-xs text-gray-400 mb-6 font-mono bg-gray-50 p-2 rounded">
                            {this.state.error?.message || 'Error desconocido'}
                        </p>
                        <p className="text-xs text-gray-400 mb-6">
                            El error ha sido reportado automáticamente para su revisión.
                        </p>
                        <button
                            onClick={() => { this.setState({ hasError: false, error: null }); window.location.href = '/catalogs'; }}
                            className="px-6 py-2.5 bg-primary text-on-primary rounded-full font-semibold hover:bg-primary/90 transition mr-3"
                        >
                            Ir al inicio
                        </button>
                        <button
                            onClick={() => window.location.reload()}
                            className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-full font-semibold hover:bg-gray-200 transition"
                        >
                            Recargar
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export { reportError };
export default ErrorBoundary;
