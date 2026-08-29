import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import PrivateRoute from "../security/PrivateRoute";
import PublicRoute from "../security/PublicRoute";
import RoleRoute from "../security/RoleRoute";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import Bottombar from "../components/Bottombar";
import Login from "../pages/Login";
import CatalogList from "../pages/CatalogList";
import Profile from "../pages/Profile";
import CatalogCreate from "../pages/CatalogCreate";
import CatalogEditor from "../pages/CatalogEditor";
import CatalogDetails from "../pages/CatalogDetails";
import ProductManager from "../pages/admin/ProductManager";
import ProductDetails from "../pages/ProductDetails";
import PaletteManager from "../pages/PaletteManager";
import ThemeManager from "../pages/ThemeManager";
import { CartOffCanvas } from "../components/cart/CartOffCanvas";
import { CartProvider } from "../context/CartContext";
import ErrorBoundary from "../components/ErrorBoundary";
import CatalogStats from "../pages/CatalogStats";
import LandingPage from "../pages/LandingPage";
import UserManagement from "../pages/UserManagement";
import WebInfo from "../pages/WebInfo";
import PrivacyPolicy from "../pages/PrivacyPolicy";
import TermsOfService from "../pages/TermsOfService";
import RefundPolicy from "../pages/RefundPolicy";
import OrderPage from '../pages/OrderPage';
import OrderHistory from "../pages/OrderHistory";
import SettingsPage from "../pages/SettingsPage";
import PricingPage from "../pages/PricingPage";
import MySubscriptionPage from "../pages/MySubscriptionPage";
import MediaLibraryPage from "../pages/MediaLibraryPage";
import MyDomains from "../pages/MyDomains";
import SuperAdminLayout from "../layouts/SuperAdminLayout";
import SuperAdminDashboard from "../pages/superadmin/SuperAdminDashboard";
import CatalogReviews from "../pages/superadmin/CatalogReviews";
import ErrorLogs from "../pages/superadmin/ErrorLogs";
import TenantManager from "../pages/admin/TenantManager";
import PaymentSettings from "../pages/admin/PaymentSettings";
import BlogManagement from "../pages/admin/BlogManagement";
import StoreView from "../pages/StoreView";
import BlogList from "../pages/BlogList";
import BlogPost from "../pages/BlogPost";
import { apiFetch } from "../services/api";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function AppRouterContent() {
  const [isMobile, setIsMobile] = useState(false);
  const { user, loading } = useAuth();
  const { theme } = useTheme();
  const location = useLocation();

  // Limpiar estilos del tema en el dashboard para que use el verde institucional por defecto de Tailwind
  useEffect(() => {
    const isEditor = location.pathname.includes('/catalogs/edit');
    const isStoreFront = location.pathname.includes('/store') || location.pathname.includes('/catalogo/') || location.pathname.startsWith('/order/');

    if (!isEditor && !isStoreFront) {
      Object.keys(theme).forEach(key => {
        const cssVar = '--' + key.replace(/([A-Z])/g, "-$1").toLowerCase();
        document.documentElement.style.removeProperty(cssVar);
      });
    } else if (isStoreFront) {
      Object.keys(theme).forEach(key => {
        const cssVar = '--' + key.replace(/([A-Z])/g, "-$1").toLowerCase();
        document.documentElement.style.setProperty(cssVar, theme[key]);
      });
    }
  }, [location.pathname, theme]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isAuthRoute = ['/login'].includes(location.pathname);
  // ✅ CORREGIDO: Condición correcta para landing pages
  const isLandingPage = ['/', '/cataloginfo', '/privacy', '/terms', '/refunds', '/blog'].includes(location.pathname) || location.pathname.startsWith('/blog/');
  const isEditorRoute = location.pathname.startsWith('/catalogs/edit/');
  const isSuperAdminRoute = location.pathname.startsWith('/superadmin');
  const isStoreFront = location.pathname.includes('/store') || location.pathname.includes('/catalogo/') || location.pathname.startsWith('/order/');

  // Debug: Verificar estados
  void('User:', user);
  void('isAuthRoute:', isAuthRoute);
  void('isLandingPage:', isLandingPage);
  void('isEditorRoute:', isEditorRoute);
  void('isSuperAdminRoute:', isSuperAdminRoute);
  void('isStoreFront:', isStoreFront);
  void('isMobile:', isMobile);
  void('Current path:', location.pathname);

  // Rutas que son 100% públicas y no necesitan esperar autenticación
  const isFullyPublicRoute = ['/', '/cataloginfo', '/privacy', '/terms', '/refunds', '/blog'].includes(location.pathname) ||
    location.pathname.startsWith('/blog/') ||
    isStoreFront ||
    (location.pathname.startsWith('/catalogs/') && !location.pathname.includes('/edit/'));

  // No renderizar nada mientras se carga la autenticación (excepto en rutas públicas)
  if (loading && !isFullyPublicRoute) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  // ✅ Determinar si mostrar la interfaz de aplicación (con sidebar/navbar)
  const showAppInterface = user && !isAuthRoute && !isLandingPage && !isEditorRoute && !isSuperAdminRoute && !isStoreFront;

  return (
    <div className="flex flex-col min-h-screen">
      {/* ✅ Navbar: Solo mostrar cuando el usuario está logueado y no está en auth/landing pages */}
      {showAppInterface && <Navbar />}
      
      {/* Cart siempre disponible */}
      <CartOffCanvas />
      
      <div className="flex flex-1 relative">
        {/* ✅ Sidebar: Solo en desktop, cuando el usuario está logueado y no está en auth/landing pages */}
        {showAppInterface && !isMobile && <Sidebar />}

        <main
          className={`flex-1 transition-all duration-300 overflow-y-auto ${
            showAppInterface ? 'h-[calc(100vh-4rem)]' : 'h-screen'
          } ${
            showAppInterface && !isMobile ? "lg:ml-[280px]" : "ml-0"
          } ${showAppInterface && isMobile ? 'pb-16' : 'pb-0'}`}
        >
          <Routes>
            {/* Rutas públicas */}
            <Route path="/" element={<WebInfo />} />
            <Route path="/cataloginfo" element={<LandingPage />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsOfService />} />
            <Route path="/refunds" element={<RefundPolicy />} />
            <Route path="/blog" element={<BlogList />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route 
              path="/login" 
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              } 
            />
            
            {/* Rutas de pedidos */}
            <Route path="/orders" element={<PrivateRoute><OrderHistory /></PrivateRoute>} />
            <Route path="/order/:orderId" element={<OrderPage />} />
            
            {/* Rutas protegidas */}
            <Route path="/catalogs" element={<PrivateRoute><CatalogList /></PrivateRoute>} />
            <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
            <Route path="/palettes" element={<PrivateRoute><PaletteManager /></PrivateRoute>} />
            <Route path="/themes" element={<PrivateRoute><ThemeManager /></PrivateRoute>} />
            <Route path="/catalogs/create" element={<PrivateRoute><CatalogCreate /></PrivateRoute>} />
            <Route path="/catalogs/edit/:uuid" element={<PrivateRoute><CatalogEditor /></PrivateRoute>} />
            <Route path="/catalogs/:id" element={<CatalogDetails />} />
            <Route path="/catalogo/:slug" element={<CatalogDetails />} />
            <Route path="/catalogs/:id/store" element={<StoreView />} />
            <Route path="/catalogo/:slug/store" element={<StoreView />} />
            <Route path="/store" element={<StoreView />} />
            <Route path="/admin/products" element={<PrivateRoute><ProductManager /></PrivateRoute>} />
            <Route path="/catalogs/:catalogId/products/:productId" element={<ProductDetails />} />
            <Route path="/users" element={<RoleRoute allow={['admin', 'superadmin', 'auditor']}><UserManagement /></RoleRoute>} />
            <Route path="/products" element={<PrivateRoute><ProductManager /></PrivateRoute>} />
            <Route path="/catalog-stats" element={<PrivateRoute><CatalogStats /></PrivateRoute>} />
            <Route path="/settings" element={<PrivateRoute><SettingsPage /></PrivateRoute>} />
            <Route path="/subscription" element={<PrivateRoute><MySubscriptionPage /></PrivateRoute>} />
            <Route path="/domains" element={<PrivateRoute><MyDomains /></PrivateRoute>} />
            <Route path="/my-domains" element={<PrivateRoute><MyDomains /></PrivateRoute>} />
            <Route path="/media/:catalogId" element={<PrivateRoute><MediaLibraryPage /></PrivateRoute>} />
            <Route path="/media" element={<PrivateRoute><MediaLibraryPage /></PrivateRoute>} />
            
            {/* Rutas de SuperAdmin (Layout Aislado). Auditor entra en modo solo lectura. */}
            <Route path="/superadmin" element={<RoleRoute allow={['admin', 'superadmin', 'auditor']}><SuperAdminLayout /></RoleRoute>}>
                <Route path="dashboard" element={<SuperAdminDashboard />} />
                <Route path="tenants" element={<TenantManager />} />
                <Route path="payment-settings" element={<PaymentSettings />} />
                <Route path="reviews" element={<CatalogReviews />} />
                <Route path="error-logs" element={<ErrorLogs />} />
                <Route path="blog" element={<BlogManagement />} />
                <Route index element={<Navigate to="dashboard" />} />
            </Route>

            {/* Ruta por defecto */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>

      {/* ✅ Bottombar: Solo en mobile, cuando el usuario está logueado y no está en auth/landing pages */}
      {showAppInterface && isMobile && <Bottombar />}
    </div>
  );
}

function AppRouter() {
  const [resolvedSlug, setResolvedSlug] = useState(null);
  const [checkingDomain, setCheckingDomain] = useState(true);

  useEffect(() => {
    const hostname = window.location.hostname;
    // Ignorar localhost y dominio principal para la resolución de tenant
    if (hostname !== 'localhost' && hostname !== 'nicaspotni.com' && hostname !== 'www.nicaspotni.com' && !hostname.startsWith('192.168.') && !hostname.startsWith('127.0.0.')) {
      apiFetch(`public/resolve-domain?hostname=${hostname}`)
        .then(resp => {
           if (resp.redirect && resp.redirectTo) {
             window.location.replace(resp.redirectTo);
             return;
           }
           if (resp.success && resp.data) {
             setResolvedSlug(resp.data.slug);
           }
           setCheckingDomain(false);
        })
        .catch(err => {
          console.error("Error resolving domain:", err);
          setCheckingDomain(false);
        });
    } else {
      setCheckingDomain(false);
    }
  }, []);

  if (checkingDomain) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Navbar Skeleton */}
        <div className="bg-white shadow-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-200 animate-pulse rounded-full"></div>
              <div className="w-32 h-6 bg-gray-200 animate-pulse rounded"></div>
            </div>
            <div className="w-10 h-10 bg-gray-200 animate-pulse rounded-full"></div>
          </div>
        </div>

        {/* Content Skeleton */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header & Search */}
          <div className="mb-8 flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="w-full md:w-1/3">
              <div className="h-10 bg-gray-200 animate-pulse rounded-full w-full"></div>
            </div>
            <div className="w-full md:w-1/4">
              <div className="h-10 bg-gray-200 animate-pulse rounded-full w-full"></div>
            </div>
          </div>
          
          {/* Grid Skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={`skel-${n}`} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-col h-full">
                <div className="w-full h-48 bg-gray-200 animate-pulse rounded-xl mb-4"></div>
                <div className="h-5 bg-gray-200 animate-pulse rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 animate-pulse rounded w-full mb-1"></div>
                <div className="h-4 bg-gray-200 animate-pulse rounded w-1/2 mb-4"></div>
                <div className="mt-auto pt-4 border-t border-gray-100 flex justify-between items-center">
                  <div className="h-6 bg-gray-200 animate-pulse rounded w-1/3"></div>
                  <div className="h-10 w-24 bg-gray-200 animate-pulse rounded-lg"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (resolvedSlug) {
    return (
      <Router>
        <QueryClientProvider client={queryClient}>
          <CartProvider>
            <ErrorBoundary>
              <Routes>
                {/* Atrapa todo el tráfico del subdominio y muestra el catálogo directamente */}
                <Route path="/store" element={<StoreView />} />
                <Route path="*" element={<CatalogDetails defaultSlug={resolvedSlug} />} />
              </Routes>
              <CartOffCanvas />
            </ErrorBoundary>
          </CartProvider>
        </QueryClientProvider>
      </Router>
    );
  }

  return (
    <Router>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <CartProvider>
            <ErrorBoundary>
              <AppRouterContent />
            </ErrorBoundary>
          </CartProvider>
        </AuthProvider>
      </QueryClientProvider>
    </Router>
  );
}

export default AppRouter;
