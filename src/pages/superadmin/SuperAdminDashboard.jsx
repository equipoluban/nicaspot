import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../services/api';
import { IconUsers3D, IconStore3D, IconRevenue3D } from '../../components/ui/Icons3D';

export default function SuperAdminDashboard() {
    const [stats, setStats] = useState({
        totalUsers: 0,
        activeTenants: 0,
        mrr: 0,
    });

    useEffect(() => {
        // En un entorno real, habría un endpoint /superadmin/stats
        // Para este mockup, cargaremos los tenants y calcularemos los stats localmente
        apiFetch('superadmin/tenants').then(resp => {
            if (resp.success) {
                const users = resp.data;
                const active = users.filter(u => u.subscription_status === 'active');
                
                // Calcular MRR (Monthly Recurring Revenue) estimado
                let estimatedMRR = 0;
                active.forEach(u => {
                    if (u.plan_id === 'pro') estimatedMRR += 9.99;
                    if (u.plan_id === 'enterprise') estimatedMRR += 49.99; // Estimado
                });

                setStats({
                    totalUsers: users.length,
                    activeTenants: active.length,
                    mrr: estimatedMRR.toFixed(2)
                });
            }
        });
    }, []);

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Dashboard Global</h1>
                <p className="text-gray-500 mt-1">Resumen del rendimiento de NicaSpot CRM.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* Stat 1 */}
                <div className="bg-white rounded-[22px] shadow-sm border border-gray-200 p-6 flex items-center gap-4 hover:shadow-md transition">
                    <IconUsers3D size={56} />
                    <div>
                        <p className="text-sm font-medium text-gray-500">Usuarios Registrados</p>
                        <h3 className="text-2xl font-bold text-gray-900">{stats.totalUsers}</h3>
                    </div>
                </div>

                {/* Stat 2 */}
                <div className="bg-white rounded-[22px] shadow-sm border border-gray-200 p-6 flex items-center gap-4 hover:shadow-md transition">
                    <IconStore3D size={56} />
                    <div>
                        <p className="text-sm font-medium text-gray-500">Clientes Activos (Pro/Enterprise)</p>
                        <h3 className="text-2xl font-bold text-gray-900">{stats.activeTenants}</h3>
                    </div>
                </div>

                {/* Stat 3 */}
                <div className="bg-white rounded-[22px] shadow-sm border border-gray-200 p-6 flex items-center gap-4 hover:shadow-md transition">
                    <IconRevenue3D size={56} />
                    <div>
                        <p className="text-sm font-medium text-gray-500">Ingreso Recurrente (MRR)</p>
                        <h3 className="text-2xl font-bold text-gray-900">${stats.mrr}</h3>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-bold mb-4">Bienvenido al Panel SuperAdmin de NicaSpot</h2>
                <p className="text-gray-600">
                    Desde este panel podrás administrar las cuentas de todos los clientes de la plataforma, gestionar sus suscripciones manuales (1 año o más), supervisar los catálogos creados y revisar solicitudes de moderación.
                </p>
            </div>
        </div>
    );
}
