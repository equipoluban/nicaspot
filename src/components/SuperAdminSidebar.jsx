import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/nicaspot.png";

function SuperAdminSidebar() {
  const { user } = useAuth();

  const linkStyles = ({ isActive }) =>
    `flex items-center gap-md rounded-full mx-md my-1 px-md py-sm font-label-md text-label-md group transition-all ${
      isActive 
        ? "bg-inverse-surface text-surface-container-lowest" 
        : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
    }`;

  const navItem = (path, icon, label, end = false) => (
    <NavLink to={path} end={end} className={linkStyles}>
      {({ isActive }) => (
        <>
          <span className={`material-symbols-outlined ${isActive ? '' : 'opacity-70 group-hover:opacity-100'}`} style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>
            {icon}
          </span>
          {label}
        </>
      )}
    </NavLink>
  );

  return (
    <nav className="bg-surface-container-low fixed left-0 top-0 h-full w-[280px] hidden lg:flex flex-col border-r border-outline-variant/30 z-50">
      {/* Header */}
      <div className="px-lg py-xl flex flex-col items-center justify-center border-b border-outline-variant/30 text-center">
        <img src={logo} alt="NicaSpot Logo" className="h-16 w-auto mb-2" />
        <div>
          <h1 className="font-headline-sm text-headline-sm font-bold text-on-surface">Super Admin</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant">Suite Empresarial</p>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex flex-col h-full py-md overflow-y-auto custom-scrollbar">
        {navItem("/superadmin/dashboard", "dashboard", "Resumen", true)}
        {navItem("/superadmin/tenants", "group", "Clientes")}
        {navItem("/superadmin/payment-settings", "payments", "Métodos de Pago")}
        {navItem("/superadmin/blog", "article", "Blog")}
        {navItem("/superadmin/reviews", "rule", "Revisiones")}
        {navItem("/superadmin/error-logs", "bug_report", "Errores de Sistema")}
        
        <div className="mt-8 mb-2 px-6">
            <p className="text-[11px] font-bold tracking-wider text-on-surface-variant/60 uppercase">Volver</p>
        </div>
        {navItem("/catalogs", "arrow_back", "Salir al POS")}
      </div>
    </nav>
  );
}

export default SuperAdminSidebar;
