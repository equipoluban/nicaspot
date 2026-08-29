import React, { useEffect, useState } from "react";
import { apiFetch } from "../services/api";
import { useAuth } from "../context/AuthContext";
import Swal from "sweetalert2";
import { Link } from "react-router-dom";

function CatalogStats() {
  const { user } = useAuth();
  const [catalogs, setCatalogs] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCatalogs = async () => {
      if (user) {
        try {
          const catalogsResp = await apiFetch('catalogs/list');

          // Usa los datos del contexto de auth para el profile en lugar de hacer otro fetch
          setProfile(user);

          if (catalogsResp.success) {
            setCatalogs(catalogsResp.data || []);
          } else {
            throw new Error(catalogsResp.message || 'Error al cargar');
          }
        } catch (error) {
          console.error("Error fetching catalogs:", error);
          Swal.fire("Error", "No se pudieron cargar las estadísticas", "error");
        } finally {
          setLoading(false);
        }
      }
    };

    fetchCatalogs();
  }, [user]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[500px]">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-margin-mobile md:p-margin-desktop bg-background">
      <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h1 className="text-display-sm font-bold text-on-surface">Estadísticas</h1>
            <p className="text-body-lg text-on-surface-variant mt-1">Monitorea el rendimiento de tus catálogos</p>
        </div>
      </div>

      {catalogs.length > 0 ? (
        <div className="relative">
          {(!profile?.subscription || (profile.subscription.typeName && profile.subscription.typeName.toLowerCase().includes('gratis'))) && (
            <div className="absolute inset-0 z-10 bg-background/60 backdrop-blur-sm rounded-[32px] flex flex-col items-center justify-center p-8 text-center">
                <div className="bg-surface-container-lowest p-8 rounded-3xl shadow-xl border border-primary/30 max-w-md w-full">
                    <span className="material-symbols-outlined text-[64px] text-primary mb-4">insights</span>
                    <h2 className="text-headline-sm font-bold text-on-surface mb-2">Estadísticas Avanzadas</h2>
                    <p className="text-body-lg text-on-surface-variant mb-6">
                        Descubre qué catálogos generan más interacción, rastrea tus visitas por cada catálogo y optimiza tus ventas.
                        Esta función es exclusiva de los planes de pago.
                    </p>
                    <Link to="/subscription" className="bg-primary text-on-primary px-8 py-3 rounded-full font-bold shadow-md hover:bg-primary/90 transition-transform hover:scale-105 inline-block">
                        Mejorar Plan
                    </Link>
                </div>
            </div>
          )}
          
          <div className="grid grid-cols-1 gap-6">
            {catalogs.map((catalog) => (
              <div
                key={catalog.id}
                className="bg-surface-container-lowest rounded-[32px] shadow-sm border border-outline-variant/30 overflow-hidden flex flex-col md:flex-row transition-colors hover:border-outline-variant/60"
              >
                <div className="md:w-1/3 relative h-48 md:h-auto">
                  {catalog.cover_image_url ? (
                    <img
                      src={catalog.cover_image_url}
                      alt={catalog.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-surface-container flex items-center justify-center">
                      <span className="material-symbols-outlined text-[64px] text-outline opacity-50">storefront</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                    <h2 className="text-headline-sm font-bold text-white truncate w-full">{catalog.name || "Catálogo sin título"}</h2>
                  </div>
                </div>
                
                <div className="p-8 flex-1 grid grid-cols-1 sm:grid-cols-2 gap-6 bg-surface-container-lowest">
                  <div className="bg-surface-container-low p-6 rounded-[24px] border border-outline-variant/20 flex flex-col justify-between group hover:bg-primary-container hover:border-primary-container transition-colors">
                    <div className="flex items-center text-on-surface-variant group-hover:text-on-primary-container">
                      <span className="material-symbols-outlined text-primary mr-3 text-[28px] group-hover:text-primary">visibility</span>
                      <h3 className="font-label-md font-bold uppercase tracking-wider">Visitas Totales</h3>
                    </div>
                    <p className="text-display-sm font-bold text-primary mt-4">{catalog.views || 0}</p>
                  </div>

                  <div className="bg-surface-container-low p-6 rounded-[24px] border border-outline-variant/20 flex flex-col justify-between group hover:bg-tertiary-container hover:border-tertiary-container transition-colors">
                    <div className="flex items-center text-on-surface-variant group-hover:text-on-tertiary-container">
                      <span className="material-symbols-outlined text-tertiary mr-3 text-[28px] group-hover:text-tertiary">touch_app</span>
                      <h3 className="font-label-md font-bold uppercase tracking-wider">Interacciones</h3>
                    </div>
                    <p className="text-display-sm font-bold text-tertiary mt-4">0</p>
                    <p className="text-body-sm text-on-surface-variant mt-2 group-hover:text-on-tertiary-container/80">(Próximamente)</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-surface-container-lowest rounded-[32px] shadow-sm p-16 text-center border border-outline-variant/30 flex flex-col items-center">
          <span className="material-symbols-outlined text-[80px] text-outline mb-6">bar_chart</span>
          <h2 className="text-headline-sm font-bold text-on-surface mb-2">No hay datos disponibles</h2>
          <p className="text-body-lg text-on-surface-variant max-w-md">
            Aún no tienes catálogos creados o no han recibido visitas para mostrar estadísticas.
          </p>
        </div>
      )}
    </div>
  );
}

export default CatalogStats;
