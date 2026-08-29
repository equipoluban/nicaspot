import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useCart } from '../context/CartContext';
import { FiShoppingCart, FiSearch, FiArrowLeft, FiAlertCircle, FiClock, FiCheckCircle } from 'react-icons/fi';
import { ProductDetailsModal } from '../components/products/ProductDetailsModal';

export default function StoreView() {
  const { id, slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState(null);
  const [catalogName, setCatalogName] = useState("");
  const [catalogLogo, setCatalogLogo] = useState("");
  const [globalStyles, setGlobalStyles] = useState(null);
  const [catalogSettings, setCatalogSettings] = useState(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setErrorState(null);
      try {
        // Fetch Catalog info to get logo, name and styles
        let catalogResp;
        if (slug) {
          catalogResp = await apiFetch(`public/catalogs/by-slug/${slug}`);
        } else if (id) {
          catalogResp = await apiFetch(`public/catalogs/${id}`);
        } else {
          const hostname = window.location.hostname;
          let subPart = hostname.split('.')[0];
          if (subPart && subPart !== 'localhost' && subPart !== 'www') {
            catalogResp = await apiFetch(`public/catalogs/by-slug/${subPart}`);
          }
        }

        if (catalogResp?.success && catalogResp.data) {
          setCatalogName(catalogResp.data.name || catalogResp.data.title || "Catálogo");
          setCatalogLogo(catalogResp.data.logo_url || catalogResp.data.logoUrl || "");
          if (catalogResp.data.global_styles) {
            setGlobalStyles(
              typeof catalogResp.data.global_styles === 'string' 
                ? JSON.parse(catalogResp.data.global_styles) 
                : catalogResp.data.global_styles
            );
          }
          if (catalogResp.data.settings) {
            setCatalogSettings(
              typeof catalogResp.data.settings === 'string'
                ? JSON.parse(catalogResp.data.settings)
                : catalogResp.data.settings
            );
          }
        }

        // Fetch all products
        let prodsResp;
        if (catalogResp?.data?.products && Array.isArray(catalogResp.data.products)) {
          prodsResp = { success: true, data: catalogResp.data.products };
        } else {
          const catalogParam = slug ? `slug=${slug}` : id ? `catalog_id=${id}` : (catalogResp?.data?.id ? `catalog_id=${catalogResp.data.id}` : '');
          prodsResp = await apiFetch(`public/products?limit=1000${catalogParam ? '&' + catalogParam : ''}`);
        }
        
        if (prodsResp?.success && Array.isArray(prodsResp.data)) {
          setProducts(prodsResp.data);
          
          // Extraer categorías únicas
          const cats = new Set();
          prodsResp.data.forEach(p => {
             if (p.category_name) cats.add(p.category_name);
             else if (p.category) cats.add(p.category);
             if (Array.isArray(p.categories)) {
                 p.categories.forEach(c => cats.add(typeof c === 'string' ? c : c.name));
             }
          });
          setCategories(Array.from(cats));
        }

      } catch (err) {
        console.error("Error fetching store data:", err);
        setErrorState(err.message || 'El catálogo no está disponible en este momento.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, slug]);

  const isProductOutOfStock = (p) => {
    if (catalogSettings?.stock?.allow_backorder) return false;
    if (p.status === 'out_of_stock') return true;
    if (p.status === 'available') return false;
    return p.stock !== null && p.stock !== undefined && p.stock !== '' && Number(p.stock) <= 0;
  };

  const isProductLowStock = (p) => {
    return p.stock !== null && p.stock !== undefined && p.stock !== '' && Number(p.stock) > 0 && Number(p.stock) <= 5;
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    let pCategory = p.category_name || p.category || '';
    if (Array.isArray(p.categories)) {
        pCategory = p.categories.map(c => typeof c === 'string' ? c : c.name).join(',');
    }

    const matchesCategory = selectedCategory === "all" || pCategory.includes(selectedCategory);

    return matchesSearch && matchesCategory;
  });

  const primaryColor = globalStyles?.colors?.primary || '#2563eb';
  const textColor = globalStyles?.colors?.text || '#1f2937';
  const fontFam = globalStyles?.fontFamily || 'Inter, sans-serif';

  if (loading) {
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

  if (errorState) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6" style={{ fontFamily: fontFam }}>
        <div className="max-w-md w-full bg-white rounded-2xl p-8 shadow-sm border border-gray-200 text-center">
          <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-amber-200">
            <FiClock size={28} />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Catálogo No Disponible</h2>
          <p className="text-sm text-gray-600 mb-6 leading-relaxed">
            {errorState}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button 
              onClick={() => navigate('/')}
              className="px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary/90 transition shadow-sm"
            >
              Ir al Inicio
            </button>
            <button 
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-gray-100 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-200 transition"
            >
              Reintentar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col" style={{ fontFamily: fontFam }}>
      {/* Header Estático con colores del catálogo */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate(-1)}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
            >
              <FiArrowLeft className="text-xl" style={{ color: textColor }} />
            </button>
            <div className="flex items-center gap-3">
              {catalogLogo && <img src={catalogLogo} alt="Logo" className="h-8 w-auto object-contain" />}
              <span className="font-bold text-lg hidden sm:block" style={{ color: textColor }}>{catalogName}</span>
            </div>
          </div>
          
          <div className="flex-1 max-w-md mx-4">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="Buscar productos..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-100 border-transparent rounded-full focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Sidebar de Categorías */}
          <div className="w-full md:w-64 shrink-0">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 sticky top-24">
              <h3 className="font-bold text-lg mb-4 pb-2 border-b" style={{ color: textColor }}>Categorías</h3>
              <ul className="space-y-2 max-h-[60vh] overflow-y-auto">
                <li>
                  <button 
                    onClick={() => setSelectedCategory('all')}
                    className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${selectedCategory === 'all' ? 'bg-blue-50 font-bold' : 'hover:bg-gray-50'}`}
                    style={selectedCategory === 'all' ? { color: primaryColor } : { color: textColor }}
                  >
                    Todos los productos
                  </button>
                </li>
                {categories.map((cat, idx) => (
                  <li key={idx}>
                    <button 
                      onClick={() => setSelectedCategory(cat)}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${selectedCategory === cat ? 'bg-blue-50 font-bold' : 'hover:bg-gray-50'}`}
                      style={selectedCategory === cat ? { color: primaryColor } : { color: textColor }}
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Grid de Productos */}
          <div className="flex-1">
            <div className="mb-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold" style={{ color: textColor }}>
                {selectedCategory === 'all' ? 'Todos los productos' : selectedCategory}
              </h2>
              <span className="text-gray-500">{filteredProducts.length} resultados</span>
            </div>

            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: primaryColor }}></div>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-100">
                <FiSearch className="text-5xl text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-700 mb-2">No se encontraron productos</h3>
                <p className="text-gray-500">Intenta con otra búsqueda o categoría.</p>
                <button 
                  onClick={() => { setSearchTerm(''); setSelectedCategory('all'); }}
                  className="mt-4 px-6 py-2 rounded-lg font-bold text-white transition-all hover:opacity-90"
                  style={{ backgroundColor: primaryColor }}
                >
                  Ver todos
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredProducts.map(p => {
                  const outOfStock = isProductOutOfStock(p);
                  const lowStock = isProductLowStock(p);
                  const imgUrl = p.images?.[0] || p.image_url;

                  return (
                    <div 
                      key={p.id} 
                      className="bg-white border border-gray-100 rounded-xl overflow-hidden group hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col"
                      onClick={() => { setSelectedProduct(p); setIsModalOpen(true); }}
                    >
                      <div className="relative aspect-square bg-gray-50 overflow-hidden">
                        {imgUrl ? (
                          <img src={imgUrl} alt={p.name} className="object-cover w-full h-full group-hover:scale-105 transition duration-500" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">Sin imagen</div>
                        )}
                        {p.is_offer === 1 && (
                          <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">OFERTA</span>
                        )}
                        {outOfStock ? (
                          <span className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm flex items-center gap-1">
                            <FiAlertCircle className="text-[10px]" /> Agotado
                          </span>
                        ) : lowStock ? (
                          <span className="absolute top-2 right-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm flex items-center gap-1">
                            <FiClock className="text-[10px]" /> Últimas {p.stock}
                          </span>
                        ) : (
                          <span className="absolute top-2 right-2 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm flex items-center gap-1">
                            <FiCheckCircle className="text-[10px]" /> Stock
                          </span>
                        )}
                      </div>
                      <div className="p-4 text-center flex-1 flex flex-col justify-between">
                        <div>
                          <h4 className="font-bold text-sm line-clamp-2 min-h-[40px] leading-tight" style={{ color: textColor }}>{p.name}</h4>
                          <div className="mt-2">
                            {p.is_offer ? (
                              <div className="flex justify-center gap-2 items-center">
                                <span className="text-gray-400 line-through text-xs">${parseFloat(p.price).toFixed(2)}</span>
                                <span className="font-bold text-blue-600">${parseFloat(p.offer_price).toFixed(2)}</span>
                              </div>
                            ) : (
                              <span className="font-bold text-blue-600">${parseFloat(p.price).toFixed(2)}</span>
                            )}
                          </div>
                        </div>
                        <button 
                          onClick={(e) => { e.stopPropagation(); if (!outOfStock) addToCart(p); }}
                          disabled={outOfStock}
                          className={`mt-4 w-full text-xs font-bold py-2.5 rounded-lg transition flex items-center justify-center gap-1.5 hover:opacity-90 ${outOfStock ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'text-white'}`}
                          style={outOfStock ? {} : { backgroundColor: primaryColor }}
                        >
                          <FiShoppingCart className="text-sm" />
                          {outOfStock ? 'Agotado' : 'Añadir'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      <ProductDetailsModal 
        product={selectedProduct} 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        catalogSettings={catalogSettings}
      />
    </div>
  );
}
