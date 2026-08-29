import React, { createContext, useContext, useState, useEffect } from 'react';

const TenantContext = createContext();

export const TenantProvider = ({ children }) => {
    const [tenant, setTenant] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // En producción, el tenant lo define el subdominio de la URL (ej. mitienda.nicaspotni.com)
        // En desarrollo local (localhost:5173), podemos forzar un tenant mediante localStorage o un Query Param
        const urlParams = new URLSearchParams(window.location.search);
        let tenantId = urlParams.get('tenant') || localStorage.getItem('nicaspot_tenant_id');

        // Si no estamos en localhost, podríamos inferir el tenant del hostname
        const hostname = window.location.hostname;
        if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
            // El backend se encargará de resolver el hostname. 
            // Solo mandamos información extra si es necesario.
        }

        if (tenantId) {
            localStorage.setItem('nicaspot_tenant_id', tenantId);
            setTenant(tenantId);
        }
        
        setIsLoading(false);
    }, []);

    // Proporcionar el ID del tenant para axios/fetch
    return (
        <TenantContext.Provider value={{ tenant, setTenant, isLoading }}>
            {children}
        </TenantContext.Provider>
    );
};

export const useTenant = () => useContext(TenantContext);
