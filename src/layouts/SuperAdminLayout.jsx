import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SuperAdminSidebar from '../components/SuperAdminSidebar';

export default function SuperAdminLayout() {
    const { user, loading } = useAuth();

    if (loading) return <div>Cargando...</div>;

    // Verificar permisos
    if (!user || (user.role !== 'superadmin' && user.role !== 'admin')) {
        return <Navigate to="/" />;
    }

    return (
        <div className="flex h-screen bg-background overflow-hidden">
            <SuperAdminSidebar />
            <div className="flex-1 lg:ml-[280px] flex flex-col min-h-0 bg-background overflow-y-auto">
                <main className="p-margin-mobile md:p-margin-desktop">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
