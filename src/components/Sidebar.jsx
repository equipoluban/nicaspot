import React, { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../services/api";
import logo from "../assets/nicaspot.png";

function Sidebar() {
  const { sidebarShow, setSidebarShow, user, isMobile, setIsMobile } = useAuth();
  const [catalogs, setCatalogs] = React.useState([]);
  const [isMediaMenuOpen, setIsMediaMenuOpen] = React.useState(false);

  React.useEffect(() => {
    if (user) {
      apiFetch('catalogs').then(resp => {
        if (resp.success) {
          setCatalogs(resp.data);
        }
      }).catch(err => console.error("Error cargando catálogos en sidebar", err));
    }
  }, [user]);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (mobile) {
        setSidebarShow(false);
      } else {
        setSidebarShow(true);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [setSidebarShow, setIsMobile]);

  const shouldRenderSidebar = (isMobile && sidebarShow) || (user && !isMobile && sidebarShow);

  if (!shouldRenderSidebar || !user) {
    return null;
  }

  const linkStyles = ({ isActive }) =>
    `flex items-center gap-md rounded-full mx-md my-1 px-md py-sm font-label-md text-label-md group transition-all ${
      isActive
        ? "bg-inverse-surface text-surface-container-lowest"
        : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
    }`;

  const navItem = (path, icon, label, end = false, id = null) => (
    <NavLink to={path} end={end} className={linkStyles} id={id}>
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
    <nav className="bg-surface-container-low fixed left-0 top-0 h-full w-[280px] flex flex-col border-r border-outline-variant/30 z-50">
      {/* Header */}
      <div className="px-lg py-xl flex flex-col items-center justify-center text-center">
        <img src={logo} alt="NicaSpot Logo" className="h-16 w-auto mb-2" />
        <div>
          <h1 className="font-headline-sm text-headline-sm font-bold text-on-surface">NicaSpot Admin</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant">Suite Empresarial</p>
        </div>
      </div>

      <div className="flex flex-col h-full py-md overflow-y-auto custom-scrollbar">
        {navItem("/catalogs", "dashboard", "Catálogos", true, "tour-catalogs")}
        {navItem("/products", "inventory_2", "Productos", false, "tour-products")}
        {navItem("/orders", "shopping_cart", "Pedidos", false, "tour-orders")}
        {navItem("/domains", "language", "Mis Dominios", false, "tour-domains")}
        {navItem("/catalog-stats", "bar_chart", "Estadísticas", false, "tour-stats")}
        {navItem("/subscription", "payments", "Suscripción", false, "tour-subscription")}
        
        {/* Media Library Expandable Menu */}
        <div className="flex flex-col mx-md my-1">
          <button 
            onClick={() => setIsMediaMenuOpen(!isMediaMenuOpen)}
            className={`flex items-center justify-between gap-md rounded-full px-md py-sm font-label-md text-label-md group transition-all text-on-surface-variant hover:bg-surface-container hover:text-on-surface w-full`}
          >
            <div className="flex items-center gap-md">
              <span className="material-symbols-outlined opacity-70 group-hover:opacity-100">
                perm_media
              </span>
              Medios
            </div>
            <span className={`material-symbols-outlined text-[18px] transition-transform ${isMediaMenuOpen ? 'rotate-180' : ''}`}>
              expand_more
            </span>
          </button>
          
          {isMediaMenuOpen && (
            <div className="flex flex-col mt-1 ml-4 pl-4 border-l-2 border-outline-variant/30 space-y-1">
              {navItem("/media", "image", "Galería General")}
              {catalogs.map(catalog => (
                <NavLink 
                  key={catalog.id}
                  to={`/media/${catalog.id}`} 
                  className={({ isActive }) => `flex items-center gap-2 rounded-full px-3 py-1.5 font-body-sm text-body-sm transition-all ${
                    isActive ? "bg-inverse-surface/10 text-on-surface font-bold" : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500/70 inline-block"></span>
                  <span className="truncate">{catalog.name}</span>
                </NavLink>
              ))}
            </div>
          )}
        </div>

        {navItem("/profile", "person", "Perfil")}
        {navItem("/settings", "settings", "Configuración", false, "tour-settings")}
        
        {(user.role === "admin" || user.role === "superadmin") && (
            <>
              <div className="mt-8 mb-2 px-6">
                  <p className="text-[11px] font-bold tracking-wider text-on-surface-variant/60 uppercase">Administración</p>
              </div>
              {navItem("/superadmin/dashboard", "admin_panel_settings", "SuperAdmin")}
            </>
        )}
      </div>

      <div className="mt-auto p-md border-t border-outline-variant/30">
        <NavLink to="/catalogs/create" className="w-full bg-surface-container-lowest border border-outline-variant/30 text-on-surface font-label-md text-label-md rounded-full py-sm px-md flex items-center justify-center gap-sm hover:bg-surface-container transition-colors shadow-sm">
          <span className="material-symbols-outlined text-[20px]">add</span>
          Nuevo Catálogo
        </NavLink>
      </div>
      
      {isMobile && (
        <button 
          onClick={() => setSidebarShow(false)}
          className="absolute -right-12 top-6 bg-white p-2 rounded-full shadow-lg lg:hidden"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      )}
    </nav>
  );
}

export default Sidebar;