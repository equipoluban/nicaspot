import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../services/api';
import Swal from 'sweetalert2';

export default function TenantManager() {
    const [tenants, setTenants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterPlan, setFilterPlan] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterAuth, setFilterAuth] = useState('all');

    // Modales
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isSubModalOpen, setIsSubModalOpen] = useState(false);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [isCatalogsModalOpen, setIsCatalogsModalOpen] = useState(false);

    // Tenant seleccionado para modales
    const [selectedTenant, setSelectedTenant] = useState(null);

    // Formulario Crear Negocio
    const [createForm, setCreateForm] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        plan_id: 'pro',
        duration_years: 1
    });

    // Formulario Suscripción Manual
    const [subForm, setSubForm] = useState({
        plan_id: 'pro',
        duration_years: 1
    });

    // Formulario Resetear Contraseña
    const [newPassword, setNewPassword] = useState('');

    // Catálogos del tenant seleccionado
    const [tenantCatalogs, setTenantCatalogs] = useState([]);
    const [loadingCatalogs, setLoadingCatalogs] = useState(false);

    const loadTenants = async () => {
        setLoading(true);
        try {
            const resp = await apiFetch('superadmin/tenants');
            if (resp.success) {
                setTenants(resp.data);
            }
        } catch (error) {
            Swal.fire('Error', 'No se pudieron cargar los clientes: ' + error.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTenants();
    }, []);

    // Formateador de tiempo restante de suscripción
    const getSubscriptionStatusInfo = (tenant) => {
        if (!tenant.plan_id || tenant.plan_id === 'free') {
            return {
                text: 'Plan Gratuito',
                subtext: 'Sin vencimiento',
                badgeClass: 'bg-surface-container-high text-on-surface-variant border border-outline-variant/30',
                isExpired: false
            };
        }

        if (!tenant.subscription_expires_at) {
            return {
                text: 'Activo (Indefinido)',
                subtext: 'Sin fecha registrada',
                badgeClass: 'bg-primary/10 text-primary border border-primary/20',
                isExpired: false
            };
        }

        const now = new Date();
        const expiresAt = new Date(tenant.subscription_expires_at);
        const diffTime = expiresAt - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        const formattedDate = expiresAt.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });

        if (diffDays <= 0) {
            return {
                text: 'Vencida',
                subtext: `Expiró el ${formattedDate}`,
                badgeClass: 'bg-error-container text-on-error-container border border-error/30 font-bold',
                isExpired: true
            };
        }

        if (diffDays <= 30) {
            return {
                text: `Vence en ${diffDays} día${diffDays === 1 ? '' : 's'}`,
                subtext: `Hasta ${formattedDate}`,
                badgeClass: 'bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-400/40 font-semibold',
                isExpired: false
            };
        }

        const months = Math.floor(diffDays / 30);
        return {
            text: `Vence en ~${months} meses (${diffDays}d)`,
            subtext: `Hasta ${formattedDate}`,
            badgeClass: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-400/40 font-medium',
            isExpired: false
        };
    };

    // Crear Nuevo Cliente
    const handleCreateTenant = async (e) => {
        e.preventDefault();
        if (!createForm.name || !createForm.email || !createForm.password) {
            Swal.fire('Campos requeridos', 'Por favor completa nombre, correo y contraseña.', 'warning');
            return;
        }

        if (createForm.plan_id !== 'free' && parseInt(createForm.duration_years) < 1) {
            Swal.fire('Duración Inválida', 'La activación manual debe ser de al menos 1 año.', 'warning');
            return;
        }

        try {
            const resp = await apiFetch('superadmin/tenants', {
                method: 'POST',
                body: JSON.stringify(createForm)
            });

            if (resp.success) {
                Swal.fire('¡Creado!', 'El cliente ha sido registrado exitosamente.', 'success');
                setIsCreateModalOpen(false);
                setCreateForm({
                    name: '',
                    email: '',
                    password: '',
                    phone: '',
                    plan_id: 'pro',
                    duration_years: 1
                });
                loadTenants();
            } else {
                Swal.fire('Error', resp.message || 'No se pudo crear el cliente.', 'error');
            }
        } catch (error) {
            Swal.fire('Error', error.message || 'Error de conexión', 'error');
        }
    };

    // Abrir Modal de Suscripción Manual
    const openSubscriptionModal = (tenant) => {
        setSelectedTenant(tenant);
        setSubForm({
            plan_id: tenant.plan_id === 'free' ? 'pro' : (tenant.plan_id || 'pro'),
            duration_years: 1
        });
        setIsSubModalOpen(true);
    };

    // Guardar Suscripción Manual
    const handleSaveSubscription = async (e) => {
        e.preventDefault();
        if (!selectedTenant) return;

        if (subForm.plan_id !== 'free' && parseInt(subForm.duration_years) < 1) {
            Swal.fire('Restricción de tiempo', 'Por política del sistema para transferencias bancarias o pagos en efectivo, solo se permite activar periodos de 1 año en adelante (mínimo 1 año).', 'warning');
            return;
        }

        try {
            const resp = await apiFetch(`superadmin/tenants/${selectedTenant.id}/subscription`, {
                method: 'POST',
                body: JSON.stringify({
                    plan_id: subForm.plan_id,
                    duration_years: parseInt(subForm.duration_years) || 1,
                    status: 'active'
                })
            });

            if (resp.success) {
                Swal.fire('¡Suscripción Actualizada!', resp.message, 'success');
                setIsSubModalOpen(false);
                loadTenants();
            } else {
                Swal.fire('Error', resp.message || 'No se pudo actualizar la suscripción.', 'error');
            }
        } catch (error) {
            Swal.fire('Error', error.message || 'Error de conexión', 'error');
        }
    };

    // Abrir Modal de Resetear Contraseña
    const openPasswordModal = (tenant) => {
        setSelectedTenant(tenant);
        setNewPassword('');
        setIsPasswordModalOpen(true);
    };

    // Generar contraseña aleatoria
    const generateRandomPassword = () => {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$';
        let pass = '';
        for (let i = 0; i < 10; i++) {
            pass += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        setNewPassword(pass);
    };

    // Guardar Nueva Contraseña
    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (!newPassword || newPassword.length < 6) {
            Swal.fire('Contraseña inválida', 'La contraseña debe tener al menos 6 caracteres.', 'warning');
            return;
        }

        try {
            const resp = await apiFetch(`superadmin/tenants/${selectedTenant.id}/reset-password`, {
                method: 'POST',
                body: JSON.stringify({ new_password: newPassword })
            });

            if (resp.success) {
                Swal.fire({
                    title: '¡Contraseña Actualizada!',
                    html: `La nueva contraseña para <b>${selectedTenant.name}</b> es:<br/><br/><code class="p-2 bg-gray-100 dark:bg-gray-800 rounded font-mono text-lg select-all">${newPassword}</code><br/><br/>Asegúrate de entregársela al cliente.`,
                    icon: 'success'
                });
                setIsPasswordModalOpen(false);
            } else {
                Swal.fire('Error', resp.message || 'No se pudo resetear la contraseña.', 'error');
            }
        } catch (error) {
            Swal.fire('Error', error.message || 'Error de conexión', 'error');
        }
    };

    // Suspender / Activar Tenant
    const handleToggleStatus = async (tenant) => {
        const action = tenant.status === 'active' ? 'suspender' : 'reactivar';
        const result = await Swal.fire({
            title: `¿Deseas ${action} esta cuenta?`,
            text: tenant.status === 'active' 
                ? `El cliente ${tenant.name} no podrá iniciar sesión en la plataforma.`
                : `El cliente ${tenant.name} volverá a tener acceso normal.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: `Sí, ${action}`,
            cancelButtonText: 'Cancelar',
            confirmButtonColor: tenant.status === 'active' ? '#ef4444' : '#10b981'
        });

        if (result.isConfirmed) {
            try {
                const resp = await apiFetch(`superadmin/tenants/${tenant.id}/toggle-status`, {
                    method: 'POST'
                });
                if (resp.success) {
                    Swal.fire('Actualizado', resp.message, 'success');
                    loadTenants();
                } else {
                    Swal.fire('Error', resp.message, 'error');
                }
            } catch (error) {
                Swal.fire('Error', error.message, 'error');
            }
        }
    };

    // Abrir Modal de Catálogos de un Tenant
    const openCatalogsModal = async (tenant) => {
        setSelectedTenant(tenant);
        setIsCatalogsModalOpen(true);
        setLoadingCatalogs(true);
        try {
            const resp = await apiFetch(`superadmin/tenants/${tenant.id}/catalogs`);
            if (resp.success) {
                setTenantCatalogs(resp.data);
            } else {
                setTenantCatalogs([]);
            }
        } catch (error) {
            console.error('Error cargando catálogos:', error);
            setTenantCatalogs([]);
        } finally {
            setLoadingCatalogs(false);
        }
    };

    // Filtros de búsqueda
    const filteredTenants = tenants.filter(tenant => {
        // Búsqueda por texto
        const search = searchTerm.toLowerCase();
        const matchName = tenant.name?.toLowerCase().includes(search);
        const matchEmail = tenant.email?.toLowerCase().includes(search);
        const matchPhone = tenant.phone?.toLowerCase().includes(search);
        const matchesSearch = !searchTerm || matchName || matchEmail || matchPhone;

        // Filtro de Plan
        const matchesPlan = filterPlan === 'all' || (tenant.plan_id || 'free') === filterPlan;

        // Filtro de Estado de Cuenta / Suscripción
        let matchesStatus = true;
        if (filterStatus === 'active') matchesStatus = tenant.status === 'active';
        if (filterStatus === 'suspended') matchesStatus = tenant.status === 'suspended';
        if (filterStatus === 'expired') {
            const statusInfo = getSubscriptionStatusInfo(tenant);
            matchesStatus = statusInfo.isExpired;
        }

        // Filtro de Proveedor de Autenticación
        const matchesAuth = filterAuth === 'all' || (tenant.auth_provider || 'email') === filterAuth;

        return matchesSearch && matchesPlan && matchesStatus && matchesAuth;
    });

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-headline-sm md:text-headline-md font-bold text-on-surface flex items-center gap-3">
                        <span className="material-symbols-outlined text-primary text-3xl">group</span>
                        Gestión de Clientes
                    </h1>
                    <p className="text-body-md text-on-surface-variant mt-1">
                        Supervisa clientes, catálogos creados, estados de suscripción manual (1 año+) y accesos.
                    </p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-primary text-on-primary font-bold shadow-md hover:bg-primary/90 hover:shadow-lg transition-all"
                >
                    <span className="material-symbols-outlined text-xl">person_add</span>
                    Crear Nuevo Cliente
                </button>
            </div>

            {/* Tarjetas de Métricas Rápidas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-surface-container-low border border-outline-variant/30 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center">
                        <span className="material-symbols-outlined text-2xl">groups</span>
                    </div>
                    <div>
                        <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Total Clientes</p>
                        <h3 className="text-2xl font-black text-on-surface">{tenants.length}</h3>
                    </div>
                </div>

                <div className="p-5 rounded-2xl bg-surface-container-low border border-outline-variant/30 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center">
                        <span className="material-symbols-outlined text-2xl">verified</span>
                    </div>
                    <div>
                        <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Suscripciones PRO/Ent</p>
                        <h3 className="text-2xl font-black text-on-surface">
                            {tenants.filter(t => t.plan_id === 'pro' || t.plan_id === 'enterprise').length}
                        </h3>
                    </div>
                </div>

                <div className="p-5 rounded-2xl bg-surface-container-low border border-outline-variant/30 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 flex items-center justify-center">
                        <span className="material-symbols-outlined text-2xl">menu_book</span>
                    </div>
                    <div>
                        <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Total Catálogos</p>
                        <h3 className="text-2xl font-black text-on-surface">
                            {tenants.reduce((acc, t) => acc + parseInt(t.catalogs_count || 0), 0)}
                        </h3>
                    </div>
                </div>

                <div className="p-5 rounded-2xl bg-surface-container-low border border-outline-variant/30 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center">
                        <span className="material-symbols-outlined text-2xl">block</span>
                    </div>
                    <div>
                        <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Suspendidos</p>
                        <h3 className="text-2xl font-black text-on-surface">
                            {tenants.filter(t => t.status === 'suspended').length}
                        </h3>
                    </div>
                </div>
            </div>

            {/* Barra de Búsqueda y Filtros */}
            <div className="p-5 rounded-2xl bg-surface-container-low border border-outline-variant/30 flex flex-col md:flex-row gap-4 justify-between items-center">
                {/* Search Input */}
                <div className="relative w-full md:w-96">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
                    <input
                        type="text"
                        placeholder="Buscar por nombre, email o teléfono..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-full bg-surface-container-lowest border border-outline-variant/40 text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                </div>

                {/* Filtros */}
                <div className="flex flex-wrap gap-2 w-full md:w-auto items-center">
                    {/* Plan Filter */}
                    <select
                        value={filterPlan}
                        onChange={(e) => setFilterPlan(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-xs font-bold text-on-surface focus:outline-none"
                    >
                        <option value="all">Todos los Planes</option>
                        <option value="free">FREE</option>
                        <option value="pro">PRO</option>
                        <option value="enterprise">ENTERPRISE</option>
                    </select>

                    {/* Status Filter */}
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-xs font-bold text-on-surface focus:outline-none"
                    >
                        <option value="all">Todos los Estados</option>
                        <option value="active">Cuentas Activas</option>
                        <option value="suspended">Cuentas Suspendidas</option>
                        <option value="expired">Suscripción Vencida</option>
                    </select>

                    {/* Auth Provider */}
                    <select
                        value={filterAuth}
                        onChange={(e) => setFilterAuth(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-xs font-bold text-on-surface focus:outline-none"
                    >
                        <option value="all">Cualquier Login</option>
                        <option value="email">Email / Contraseña</option>
                        <option value="google">Google Auth</option>
                    </select>

                    {(searchTerm || filterPlan !== 'all' || filterStatus !== 'all' || filterAuth !== 'all') && (
                        <button
                            onClick={() => {
                                setSearchTerm('');
                                setFilterPlan('all');
                                setFilterStatus('all');
                                setFilterAuth('all');
                            }}
                            className="p-2 text-xs font-bold text-primary hover:underline"
                            title="Limpiar filtros"
                        >
                            Limpiar
                        </button>
                    )}
                </div>
            </div>

            {/* Tabla de Tenants */}
            {loading ? (
                <div className="flex flex-col items-center justify-center p-12 text-on-surface-variant">
                    <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="font-bold">Cargando base de datos de clientes...</p>
                </div>
            ) : filteredTenants.length === 0 ? (
                <div className="p-12 text-center rounded-3xl bg-surface-container-low border border-outline-variant/30">
                    <span className="material-symbols-outlined text-5xl text-on-surface-variant mb-2">person_off</span>
                    <h3 className="text-lg font-bold text-on-surface">No se encontraron clientes</h3>
                    <p className="text-sm text-on-surface-variant mt-1">Prueba cambiando los filtros de búsqueda.</p>
                </div>
            ) : (
                <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/30 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-outline-variant/30 bg-surface-container-low/60 text-[11px] font-black uppercase tracking-wider text-on-surface-variant">
                                    <th className="py-4 px-6">Cliente</th>
                                    <th className="py-4 px-6">Catálogos</th>
                                    <th className="py-4 px-6">Plan Actual</th>
                                    <th className="py-4 px-6">Vencimiento / Tiempo</th>
                                    <th className="py-4 px-6">Estado Cuenta</th>
                                    <th className="py-4 px-6 text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-outline-variant/20 text-sm">
                                {filteredTenants.map(tenant => {
                                    const subInfo = getSubscriptionStatusInfo(tenant);
                                    const isGoogle = tenant.auth_provider === 'google';

                                    return (
                                        <tr key={tenant.id} className="hover:bg-surface-container-low/40 transition-colors">
                                            {/* Cliente Info */}
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-base uppercase shrink-0">
                                                        {tenant.name?.charAt(0) || 'U'}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-on-surface flex items-center gap-2">
                                                            {tenant.name}
                                                            {isGoogle ? (
                                                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800" title="Registrado con Google">
                                                                    Google
                                                                </span>
                                                            ) : (
                                                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300 border border-gray-200 dark:border-gray-700" title="Registrado con Email/Contraseña">
                                                                    Email
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="text-xs text-on-surface-variant">{tenant.email}</div>
                                                        {tenant.phone && (
                                                            <div className="text-[11px] text-on-surface-variant/80 flex items-center gap-1 mt-0.5">
                                                                <span className="material-symbols-outlined text-[13px]">phone</span>
                                                                {tenant.phone}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Catálogos Conteo e Inspección */}
                                            <td className="py-4 px-6 whitespace-nowrap">
                                                <button
                                                    onClick={() => openCatalogsModal(tenant)}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-container-low text-on-surface hover:bg-primary hover:text-on-primary transition-all text-xs font-bold border border-outline-variant/30 group"
                                                    title="Ver e inspeccionar catálogos de este cliente"
                                                >
                                                    <span className="material-symbols-outlined text-base">auto_stories</span>
                                                    <span>{tenant.catalogs_count || 0} catálogos</span>
                                                    <span className="material-symbols-outlined text-xs group-hover:translate-x-0.5 transition-transform">visibility</span>
                                                </button>
                                            </td>

                                            {/* Plan */}
                                            <td className="py-4 px-6 whitespace-nowrap">
                                                <span className={`px-3 py-1 inline-flex text-xs font-black rounded-full uppercase tracking-wider ${
                                                    tenant.plan_id === 'pro' 
                                                        ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-300' 
                                                        : tenant.plan_id === 'enterprise' 
                                                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-300' 
                                                        : 'bg-surface-container-high text-on-surface-variant border border-outline-variant/30'
                                                }`}>
                                                    {tenant.plan_id ? tenant.plan_id.toUpperCase() : 'FREE'}
                                                </span>
                                            </td>

                                            {/* Vencimiento / Tiempo Restante */}
                                            <td className="py-4 px-6 whitespace-nowrap">
                                                <div className={`inline-flex flex-col px-3 py-1.5 rounded-xl text-xs ${subInfo.badgeClass}`}>
                                                    <span className="font-bold flex items-center gap-1">
                                                        <span className="material-symbols-outlined text-sm">
                                                            {subInfo.isExpired ? 'error' : 'schedule'}
                                                        </span>
                                                        {subInfo.text}
                                                    </span>
                                                    <span className="text-[10px] opacity-80">{subInfo.subtext}</span>
                                                </div>
                                            </td>

                                            {/* Estado de Cuenta */}
                                            <td className="py-4 px-6 whitespace-nowrap">
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                                                    tenant.status === 'active' 
                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300' 
                                                        : 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
                                                }`}>
                                                    <span className="w-2 h-2 rounded-full bg-current"></span>
                                                    {tenant.status === 'active' ? 'Activo' : 'Suspendido'}
                                                </span>
                                            </td>

                                            {/* Acciones */}
                                            <td className="py-4 px-6 whitespace-nowrap text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    {/* Activar/Renovar Suscripción */}
                                                    <button
                                                        onClick={() => openSubscriptionModal(tenant)}
                                                        className="w-9 h-9 rounded-full bg-surface-container-low hover:bg-primary hover:text-on-primary text-on-surface flex items-center justify-center transition-colors"
                                                        title="Activar o Renovar Suscripción Manual (1 año+)"
                                                    >
                                                        <span className="material-symbols-outlined text-[19px]">card_membership</span>
                                                    </button>

                                                    {/* Resetear Contraseña (solo email) */}
                                                    <button
                                                        onClick={() => openPasswordModal(tenant)}
                                                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                                                            isGoogle
                                                                ? 'bg-surface-container-low text-on-surface-variant/40 cursor-not-allowed'
                                                                : 'bg-surface-container-low hover:bg-amber-500 hover:text-white text-on-surface'
                                                        }`}
                                                        title={isGoogle ? "Cuenta Google: No usa contraseña local" : "Resetear Contraseña del Cliente"}
                                                        disabled={isGoogle}
                                                    >
                                                        <span className="material-symbols-outlined text-[19px]">key</span>
                                                    </button>

                                                    {/* Suspender / Activar */}
                                                    <button
                                                        onClick={() => handleToggleStatus(tenant)}
                                                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                                                            tenant.status === 'active'
                                                                ? 'bg-surface-container-low hover:bg-rose-600 hover:text-white text-on-surface'
                                                                : 'bg-surface-container-low hover:bg-emerald-600 hover:text-white text-on-surface'
                                                        }`}
                                                        title={tenant.status === 'active' ? 'Suspender Cuenta' : 'Reactivar Cuenta'}
                                                    >
                                                        <span className="material-symbols-outlined text-[19px]">
                                                            {tenant.status === 'active' ? 'pause_circle' : 'play_circle'}
                                                        </span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* ========================================================================= */}
            {/* MODAL: CREAR NUEVO CLIENTE */}
            {/* ========================================================================= */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 bg-on-background/30 backdrop-blur-sm z-50 flex justify-center items-center p-4">
                    <div className="bg-surface-container-lowest rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-outline-variant/30">
                        <div className="p-6 border-b border-outline-variant/20 flex justify-between items-center bg-surface-container-low">
                            <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
                                <span className="material-symbols-outlined text-primary">person_add</span>
                                Crear Nuevo Cliente
                            </h3>
                            <button
                                onClick={() => setIsCreateModalOpen(false)}
                                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high"
                            >
                                <span className="material-symbols-outlined text-sm">close</span>
                            </button>
                        </div>

                        <form onSubmit={handleCreateTenant} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-on-surface-variant mb-1">Nombre Completo del Cliente *</label>
                                <input
                                    type="text"
                                    required
                                    value={createForm.name}
                                    onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                                    placeholder="Ej. Carlos Mendoza"
                                    className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-on-surface-variant mb-1">Correo Electrónico *</label>
                                <input
                                    type="email"
                                    required
                                    value={createForm.email}
                                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                                    placeholder="cliente@ejemplo.com"
                                    className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-on-surface-variant mb-1">Contraseña Inicial *</label>
                                    <input
                                        type="password"
                                        required
                                        minLength={6}
                                        value={createForm.password}
                                        onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                                        placeholder="Mínimo 6 caracteres"
                                        className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-on-surface-variant mb-1">Teléfono / WhatsApp</label>
                                    <input
                                        type="text"
                                        value={createForm.phone}
                                        onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                                        placeholder="+505 8888 8888"
                                        className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                                    />
                                </div>
                            </div>

                            <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 space-y-3">
                                <p className="text-xs font-bold text-on-surface uppercase tracking-wider flex items-center gap-1.5">
                                    <span className="material-symbols-outlined text-primary text-base">card_membership</span>
                                    Suscripción Inicial (Transferencia / Efectivo)
                                </p>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-[11px] font-bold text-on-surface-variant mb-1">Plan</label>
                                        <select
                                            value={createForm.plan_id}
                                            onChange={(e) => setCreateForm({ ...createForm, plan_id: e.target.value })}
                                            className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-xs font-bold text-on-surface"
                                        >
                                            <option value="free">FREE (Gratis)</option>
                                            <option value="pro">PRO (Recomendado)</option>
                                            <option value="enterprise">ENTERPRISE</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-on-surface-variant mb-1">
                                            Duración {createForm.plan_id !== 'free' && '(Mínimo 1 año)'}
                                        </label>
                                        <select
                                            disabled={createForm.plan_id === 'free'}
                                            value={createForm.duration_years}
                                            onChange={(e) => setCreateForm({ ...createForm, duration_years: parseInt(e.target.value) })}
                                            className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-xs font-bold text-on-surface disabled:opacity-50"
                                        >
                                            <option value={1}>1 Año (12 Meses)</option>
                                            <option value={2}>2 Años</option>
                                            <option value={3}>3 Años</option>
                                            <option value={5}>5 Años</option>
                                        </select>
                                    </div>
                                </div>
                                {createForm.plan_id !== 'free' && (
                                    <p className="text-[11px] text-on-surface-variant/80 italic">
                                        Se activará la suscripción por {createForm.duration_years} año(s) a partir de hoy.
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant/20">
                                <button
                                    type="button"
                                    onClick={() => setIsCreateModalOpen(false)}
                                    className="px-5 py-2.5 rounded-full text-xs font-bold text-on-surface-variant hover:bg-surface-container"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2.5 rounded-full text-xs font-bold bg-primary text-on-primary shadow-md hover:bg-primary/90"
                                >
                                    Guardar y Crear Cliente
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ========================================================================= */}
            {/* MODAL: ACTIVAR / RENOVAR SUSCRIPCIÓN MANUAL (MÍNIMO 1 AÑO) */}
            {/* ========================================================================= */}
            {isSubModalOpen && selectedTenant && (
                <div className="fixed inset-0 bg-on-background/30 backdrop-blur-sm z-50 flex justify-center items-center p-4">
                    <div className="bg-surface-container-lowest rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-outline-variant/30">
                        <div className="p-6 border-b border-outline-variant/20 flex justify-between items-center bg-surface-container-low">
                            <div>
                                <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
                                    <span className="material-symbols-outlined text-primary">card_membership</span>
                                    Gestionar Suscripción Manual
                                </h3>
                                <p className="text-xs text-on-surface-variant">Cliente: {selectedTenant.name}</p>
                            </div>
                            <button
                                onClick={() => setIsSubModalOpen(false)}
                                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high"
                            >
                                <span className="material-symbols-outlined text-sm">close</span>
                            </button>
                        </div>

                        <form onSubmit={handleSaveSubscription} className="p-6 space-y-5">
                            {/* Alerta de Política */}
                            <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs space-y-1">
                                <p className="font-bold flex items-center gap-1.5">
                                    <span className="material-symbols-outlined text-base">info</span>
                                    Activaciones por Transferencia / Efectivo
                                </p>
                                <p className="leading-relaxed opacity-90">
                                    Para evitar la gestión de cobros mensuales, las activaciones manuales solo se permiten por periodos de <b>1 año en adelante</b>.
                                </p>
                            </div>

                            {/* Plan Selection */}
                            <div>
                                <label className="block text-xs font-bold text-on-surface-variant mb-1.5">Selecciona el Plan</label>
                                <select
                                    value={subForm.plan_id}
                                    onChange={(e) => setSubForm({ ...subForm, plan_id: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm font-bold text-on-surface"
                                >
                                    <option value="pro">Plan PRO ($9.99/mes equiv. anual)</option>
                                    <option value="enterprise">Plan ENTERPRISE ($49.99/mes equiv. anual)</option>
                                    <option value="free">Bajar a Plan FREE (Desactivar pago)</option>
                                </select>
                            </div>

                            {/* Duration (Only if not FREE) */}
                            {subForm.plan_id !== 'free' && (
                                <div>
                                    <label className="block text-xs font-bold text-on-surface-variant mb-1.5">
                                        Duración de la Suscripción (Mínimo 1 año)
                                    </label>
                                    <div className="grid grid-cols-3 gap-2 mb-3">
                                        {[1, 2, 3].map(years => (
                                            <button
                                                key={years}
                                                type="button"
                                                onClick={() => setSubForm({ ...subForm, duration_years: years })}
                                                className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                                                    subForm.duration_years === years
                                                        ? 'bg-primary text-on-primary border-primary shadow-sm'
                                                        : 'bg-surface-container-low text-on-surface border-outline-variant/40 hover:bg-surface-container'
                                                }`}
                                            >
                                                {years} Año{years > 1 ? 's' : ''}
                                            </button>
                                        ))}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-on-surface-variant">Otro periodo (Años):</span>
                                        <input
                                            type="number"
                                            min="1"
                                            max="10"
                                            value={subForm.duration_years}
                                            onChange={(e) => setSubForm({ ...subForm, duration_years: Math.max(1, parseInt(e.target.value) || 1) })}
                                            className="w-24 px-3 py-1.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-xs font-bold text-on-surface text-center"
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Vista previa de fechas */}
                            {subForm.plan_id !== 'free' && (
                                <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/30 text-xs">
                                    <p className="text-on-surface-variant mb-1 font-medium">Resumen del Periodo:</p>
                                    <p className="font-bold text-on-surface">
                                        Extensión: +{subForm.duration_years} año(s) de servicio activo
                                    </p>
                                    <p className="text-[11px] text-on-surface-variant mt-1">
                                        Si el cliente ya tenía tiempo a favor, los {subForm.duration_years} año(s) se sumarán al final de su periodo actual.
                                    </p>
                                </div>
                            )}

                            <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant/20">
                                <button
                                    type="button"
                                    onClick={() => setIsSubModalOpen(false)}
                                    className="px-5 py-2.5 rounded-full text-xs font-bold text-on-surface-variant hover:bg-surface-container"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2.5 rounded-full text-xs font-bold bg-primary text-on-primary shadow-md hover:bg-primary/90"
                                >
                                    Confirmar y Activar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ========================================================================= */}
            {/* MODAL: RESETEAR CONTRASEÑA */}
            {/* ========================================================================= */}
            {isPasswordModalOpen && selectedTenant && (
                <div className="fixed inset-0 bg-on-background/30 backdrop-blur-sm z-50 flex justify-center items-center p-4">
                    <div className="bg-surface-container-lowest rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-outline-variant/30">
                        <div className="p-6 border-b border-outline-variant/20 flex justify-between items-center bg-surface-container-low">
                            <div>
                                <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
                                    <span className="material-symbols-outlined text-amber-500">key</span>
                                    Resetear Contraseña
                                </h3>
                                <p className="text-xs text-on-surface-variant">{selectedTenant.name} ({selectedTenant.email})</p>
                            </div>
                            <button
                                onClick={() => setIsPasswordModalOpen(false)}
                                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high"
                            >
                                <span className="material-symbols-outlined text-sm">close</span>
                            </button>
                        </div>

                        <form onSubmit={handleResetPassword} className="p-6 space-y-4">
                            {selectedTenant.auth_provider === 'google' ? (
                                <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 text-xs leading-relaxed space-y-2">
                                    <p className="font-bold flex items-center gap-1.5">
                                        <span className="material-symbols-outlined text-base">info</span>
                                        Cuenta Vinculada a Google
                                    </p>
                                    <p>
                                        Este usuario se autentica directamente con el botón de Google. No utiliza una contraseña en NicaSpot, por lo que no es necesario ni posible resetear su contraseña local.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <div>
                                        <div className="flex justify-between items-center mb-1.5">
                                            <label className="block text-xs font-bold text-on-surface-variant">Nueva Contraseña</label>
                                            <button
                                                type="button"
                                                onClick={generateRandomPassword}
                                                className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
                                            >
                                                <span className="material-symbols-outlined text-sm">casino</span>
                                                Generar Aleatoria
                                            </button>
                                        </div>
                                        <input
                                            type="text"
                                            required
                                            minLength={6}
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            placeholder="Ingresa la nueva clave..."
                                            className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/50"
                                        />
                                    </div>
                                    <p className="text-[11px] text-on-surface-variant">
                                        Al guardar, se reemplazará de inmediato y deberás entregar la nueva clave al cliente.
                                    </p>
                                </>
                            )}

                            <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant/20">
                                <button
                                    type="button"
                                    onClick={() => setIsPasswordModalOpen(false)}
                                    className="px-5 py-2.5 rounded-full text-xs font-bold text-on-surface-variant hover:bg-surface-container"
                                >
                                    Cerrar
                                </button>
                                {selectedTenant.auth_provider !== 'google' && (
                                    <button
                                        type="submit"
                                        className="px-6 py-2.5 rounded-full text-xs font-bold bg-amber-500 text-white shadow-md hover:bg-amber-600"
                                    >
                                        Guardar Nueva Contraseña
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ========================================================================= */}
            {/* MODAL: INSPECCIONAR CATÁLOGOS DEL CLIENTE */}
            {/* ========================================================================= */}
            {isCatalogsModalOpen && selectedTenant && (
                <div className="fixed inset-0 bg-on-background/30 backdrop-blur-sm z-50 flex justify-center items-center p-4">
                    <div className="bg-surface-container-lowest rounded-3xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden border border-outline-variant/30">
                        <div className="p-6 border-b border-outline-variant/20 flex justify-between items-center bg-surface-container-low shrink-0">
                            <div>
                                <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
                                    <span className="material-symbols-outlined text-primary">auto_stories</span>
                                    Catálogos de {selectedTenant.name}
                                </h3>
                                <p className="text-xs text-on-surface-variant">{selectedTenant.email} • {tenantCatalogs.length} catálogo(s) en total</p>
                            </div>
                            <button
                                onClick={() => setIsCatalogsModalOpen(false)}
                                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high"
                            >
                                <span className="material-symbols-outlined text-sm">close</span>
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-4">
                            {loadingCatalogs ? (
                                <div className="flex flex-col items-center justify-center py-12 text-on-surface-variant">
                                    <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-3"></div>
                                    <p className="text-xs font-bold">Cargando catálogos del cliente...</p>
                                </div>
                            ) : tenantCatalogs.length === 0 ? (
                                <div className="text-center py-12">
                                    <span className="material-symbols-outlined text-5xl text-on-surface-variant/40 mb-2">menu_book</span>
                                    <p className="text-sm font-bold text-on-surface">Este cliente aún no ha creado ningún catálogo.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {tenantCatalogs.map(catalog => {
                                        const publicUrl = catalog.subdomain 
                                            ? `https://${catalog.subdomain}.nicaspot.com` 
                                            : `/catalog/${catalog.slug || catalog.uuid}`;

                                        return (
                                            <div key={catalog.id} className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 flex flex-col justify-between hover:border-primary/40 transition-all">
                                                <div>
                                                    <div className="flex items-center gap-3 mb-3">
                                                        {catalog.logo_url ? (
                                                            <img src={catalog.logo_url} alt="Logo" className="w-10 h-10 rounded-xl object-cover border border-outline-variant/30" />
                                                        ) : (
                                                            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                                                                {catalog.name?.charAt(0) || 'C'}
                                                            </div>
                                                        )}
                                                        <div className="min-w-0 flex-1">
                                                            <h4 className="font-bold text-on-surface text-sm truncate">{catalog.name}</h4>
                                                            <p className="text-xs text-on-surface-variant truncate">
                                                                {catalog.subdomain ? `${catalog.subdomain}.nicaspot.com` : `/${catalog.slug || catalog.uuid}`}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-wrap gap-1.5 mb-3">
                                                        {/* Status */}
                                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                            catalog.status === 'published'
                                                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                                        }`}>
                                                            {catalog.status === 'published' ? 'Publicado' : 'Borrador'}
                                                        </span>

                                                        {/* Review Status */}
                                                        {catalog.review_status && (
                                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                                catalog.review_status === 'approved' ? 'bg-blue-100 text-blue-800' :
                                                                catalog.review_status === 'pending_review' ? 'bg-purple-100 text-purple-800' :
                                                                'bg-rose-100 text-rose-800'
                                                            }`}>
                                                                {catalog.review_status === 'approved' ? 'Aprobado' :
                                                                 catalog.review_status === 'pending_review' ? 'En Revisión' : 'Rechazado/Corrección'}
                                                            </span>
                                                        )}

                                                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-surface-container text-on-surface-variant flex items-center gap-1">
                                                            <span className="material-symbols-outlined text-[12px]">visibility</span>
                                                            {catalog.views || 0} visitas
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="pt-3 border-t border-outline-variant/20 flex justify-between items-center">
                                                    <span className="text-[11px] text-on-surface-variant">
                                                        {new Date(catalog.created_at).toLocaleDateString('es-ES')}
                                                    </span>
                                                    <a
                                                        href={publicUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-surface-container hover:bg-primary hover:text-on-primary text-xs font-bold text-on-surface transition-colors"
                                                    >
                                                        <span>Inspeccionar</span>
                                                        <span className="material-symbols-outlined text-xs">open_in_new</span>
                                                    </a>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        <div className="p-4 border-t border-outline-variant/20 bg-surface-container-low flex justify-end shrink-0">
                            <button
                                onClick={() => setIsCatalogsModalOpen(false)}
                                className="px-6 py-2 rounded-full text-xs font-bold bg-primary text-on-primary"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
