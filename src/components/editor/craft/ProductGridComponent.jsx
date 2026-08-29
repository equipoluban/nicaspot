import React, { useState, useEffect } from 'react';
import { useNode, useEditor } from '@craftjs/core';
import { ProductSelectorModal } from './ProductSelectorModal';
import { apiFetch } from '../../../services/api';
import { useCart } from '../../../context/CartContext';
import { FiCheckCircle, FiClock, FiAlertCircle, FiShoppingCart } from 'react-icons/fi';

import { SpacingControl } from '../settings/SpacingControl';
import { ColorPickerControl } from '../settings/ColorPickerControl';
import { useNavigate, useParams } from 'react-router-dom';
import { ProductDetailsModal } from '../../products/ProductDetailsModal';
import { useCatalogEditor } from '../../../context/CatalogEditorContext';

export const ProductGridSettings = ({ activeTab }) => {
  const { source, product_ids, limit, colsDesktop, colsTablet, colsMobile, gap, showImage, showName, showPrice, showBadge, showButton, showViewAllBtn, viewAllBtnText, viewAllBtnBgColor, viewAllBtnTextColor, margin, padding, cardBgColor, cardRadius, titleColor, priceColor, buttonBgColor, buttonTextColor, buttonRadius, modalBgColor, modalTitleColor, modalPriceColor, modalButtonBgColor, modalButtonTextColor, actions: { setProp } } = useNode(node => ({
    source: node.data.props.source,
    product_ids: node.data.props.product_ids,
    limit: node.data.props.limit,
    colsDesktop: node.data.props.colsDesktop,
    colsTablet: node.data.props.colsTablet,
    colsMobile: node.data.props.colsMobile,
    gap: node.data.props.gap,
    showImage: node.data.props.showImage,
    showName: node.data.props.showName,
    showPrice: node.data.props.showPrice,
    showBadge: node.data.props.showBadge,
    showButton: node.data.props.showButton,
    showViewAllBtn: node.data.props.showViewAllBtn,
    viewAllBtnText: node.data.props.viewAllBtnText,
    viewAllBtnBgColor: node.data.props.viewAllBtnBgColor,
    viewAllBtnTextColor: node.data.props.viewAllBtnTextColor,
    margin: node.data.props.margin,
    padding: node.data.props.padding,
    cardBgColor: node.data.props.cardBgColor,
    cardRadius: node.data.props.cardRadius,
    titleColor: node.data.props.titleColor,
    priceColor: node.data.props.priceColor,
    buttonBgColor: node.data.props.buttonBgColor,
    buttonTextColor: node.data.props.buttonTextColor,
    buttonRadius: node.data.props.buttonRadius,
    modalBgColor: node.data.props.modalBgColor,
    modalTitleColor: node.data.props.modalTitleColor,
    modalPriceColor: node.data.props.modalPriceColor,
    modalButtonBgColor: node.data.props.modalButtonBgColor,
    modalButtonTextColor: node.data.props.modalButtonTextColor,
  }));

  const [modalOpen, setModalOpen] = useState(false);

  if (activeTab === 'content') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Origen de Productos</label>
          <select 
            value={source} 
            onChange={(e) => setProp(props => props.source = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border bg-white outline-none focus:border-primary"
          >
            <option value="all">Todos los productos</option>
            <option value="manual">Selección Manual</option>
            <option value="featured">Destacados / Ofertas</option>
          </select>
        </div>

        {source === 'manual' && (
          <div>
            <button 
              onClick={() => setModalOpen(true)}
              className="w-full text-xs bg-primary/10 text-primary border border-primary/30 rounded py-2 hover:bg-primary/20 font-medium transition"
            >
              Seleccionar Productos ({product_ids?.length || 0})
            </button>
            <ProductSelectorModal 
              isOpen={modalOpen} 
              onClose={() => setModalOpen(false)} 
              selectedIds={product_ids || []}
              onSelectionChange={(ids) => setProp(props => props.product_ids = ids)}
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Límite de Productos</label>
          <input 
            type="number" 
            value={limit || 12} 
            onChange={(e) => setProp(props => props.limit = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            min="1"
            max="100"
          />
        </div>
      </div>
    );
  }

  if (activeTab === 'style') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-800 mb-2">Columnas Responsivas</label>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[10px] text-gray-500">Desktop</label>
              <select value={colsDesktop} onChange={e => setProp(p => p.colsDesktop = e.target.value)} className="w-full border p-1 text-xs bg-white rounded outline-none focus:border-primary">
                <option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] text-gray-500">Tablet</label>
              <select value={colsTablet} onChange={e => setProp(p => p.colsTablet = e.target.value)} className="w-full border p-1 text-xs bg-white rounded outline-none focus:border-primary">
                <option value="2">2</option><option value="3">3</option><option value="4">4</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] text-gray-500">Móvil</label>
              <select value={colsMobile} onChange={e => setProp(p => p.colsMobile = e.target.value)} className="w-full border p-1 text-xs bg-white rounded outline-none focus:border-primary">
                <option value="1">1</option><option value="2">2</option>
              </select>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Espaciado (Gap)</label>
          <select value={gap} onChange={e => setProp(p => p.gap = e.target.value)} className="w-full border p-1.5 text-xs bg-white rounded outline-none focus:border-primary">
            <option value="gap-2">Pequeño</option>
            <option value="gap-4">Medio</option>
            <option value="gap-8">Grande</option>
          </select>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <label className="block text-xs font-bold text-gray-800 mb-2">Elementos Visibles</label>
          <div className="space-y-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={showImage} onChange={e => setProp(p => p.showImage = e.target.checked)} className="rounded text-primary focus:ring-primary" /> 
              Mostrar Imagen
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={showName} onChange={e => setProp(p => p.showName = e.target.checked)} className="rounded text-primary focus:ring-primary" /> 
              Mostrar Nombre
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={showPrice} onChange={e => setProp(p => p.showPrice = e.target.checked)} className="rounded text-primary focus:ring-primary" /> 
              Mostrar Precio
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={showBadge} onChange={e => setProp(p => p.showBadge = e.target.checked)} className="rounded text-primary focus:ring-primary" /> 
              Mostrar Etiqueta de Oferta
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={showButton} onChange={e => setProp(p => p.showButton = e.target.checked)} className="rounded text-primary focus:ring-primary" /> 
              Mostrar Botón
            </label>
            <label className="flex items-center gap-2 cursor-pointer mt-2 pt-2 border-t border-gray-100">
              <input type="checkbox" checked={showViewAllBtn} onChange={e => setProp(p => p.showViewAllBtn = e.target.checked)} className="rounded text-primary focus:ring-primary" /> 
              Mostrar Botón "Ver Todos"
            </label>
            {showViewAllBtn && (
              <div className="space-y-2 mt-2 bg-gray-50 p-2 rounded border">
                <div>
                  <label className="text-[10px] text-gray-500">Texto del Botón</label>
                  <input type="text" value={viewAllBtnText} onChange={e => setProp(p => p.viewAllBtnText = e.target.value)} className="w-full border p-1 text-xs bg-white rounded outline-none" />
                </div>
                <div className="flex justify-between items-center">
                  <label className="text-[10px] text-gray-600">Fondo</label>
                  <input type="color" value={viewAllBtnBgColor} onChange={e => setProp(p => p.viewAllBtnBgColor = e.target.value)} className="w-6 h-6 rounded border cursor-pointer p-0" />
                </div>
                <div className="flex justify-between items-center">
                  <label className="text-[10px] text-gray-600">Texto</label>
                  <input type="color" value={viewAllBtnTextColor} onChange={e => setProp(p => p.viewAllBtnTextColor = e.target.value)} className="w-6 h-6 rounded border cursor-pointer p-0" />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <label className="block text-xs font-bold text-gray-800 mb-2">Colores</label>
          <div className="space-y-3">
            <ColorPickerControl
              label="Fondo de Tarjeta"
              value={cardBgColor}
              onChange={val => setProp(p => p.cardBgColor = val)}
              defaultHex="#ffffff"
            />
            <ColorPickerControl
              label="Color del Título"
              value={titleColor}
              onChange={val => setProp(p => p.titleColor = val)}
              defaultHex="var(--text)"
            />
            <ColorPickerControl
              label="Color del Precio"
              value={priceColor}
              onChange={val => setProp(p => p.priceColor = val)}
              defaultHex="var(--text)"
            />
            <ColorPickerControl
              label="Fondo del Botón"
              value={buttonBgColor}
              onChange={val => setProp(p => p.buttonBgColor = val)}
              defaultHex="var(--primary)"
            />
            <ColorPickerControl
              label="Texto del Botón"
              value={buttonTextColor}
              onChange={val => setProp(p => p.buttonTextColor = val)}
              defaultHex="#ffffff"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <label className="block text-sm font-bold text-primary mb-3 mt-2">Colores del Modal</label>
          <div className="space-y-3">
            <ColorPickerControl
              label="Fondo del Modal"
              value={modalBgColor}
              onChange={val => setProp(p => p.modalBgColor = val)}
              defaultHex="#ffffff"
            />
            <ColorPickerControl
              label="Color del Título"
              value={modalTitleColor}
              onChange={val => setProp(p => p.modalTitleColor = val)}
              defaultHex="#111827"
            />
            <ColorPickerControl
              label="Color del Precio"
              value={modalPriceColor}
              onChange={val => setProp(p => p.modalPriceColor = val)}
              defaultHex="var(--primary)"
            />
            <ColorPickerControl
              label="Fondo del Botón"
              value={modalButtonBgColor}
              onChange={val => setProp(p => p.modalButtonBgColor = val)}
              defaultHex="var(--primary)"
            />
            <ColorPickerControl
              label="Texto del Botón"
              value={modalButtonTextColor}
              onChange={val => setProp(p => p.modalButtonTextColor = val)}
              defaultHex="#ffffff"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <label className="block text-xs font-bold text-gray-800 mb-2">Bordes Redondeados</label>
          <div className="space-y-3">
             <div>
              <label className="text-[10px] text-gray-600 block mb-1">Radio Tarjeta</label>
              <input type="text" value={cardRadius} onChange={e => setProp(p => p.cardRadius = e.target.value)} placeholder="ej. 8px o 0.5rem" className="w-full text-xs border border-gray-300 rounded p-1 outline-none" />
             </div>
             <div>
              <label className="text-[10px] text-gray-600 block mb-1">Radio Botón</label>
              <input type="text" value={buttonRadius} onChange={e => setProp(p => p.buttonRadius = e.target.value)} placeholder="ej. 4px o 0.25rem" className="w-full text-xs border border-gray-300 rounded p-1 outline-none" />
             </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'advanced') {
    return (
      <div className="space-y-4">
        <SpacingControl 
          label="Margen (Margin)" 
          value={margin} 
          onChange={(val) => setProp(props => props.margin = val)} 
        />
        <SpacingControl 
          label="Espaciado Interno (Padding)" 
          value={padding} 
          onChange={(val) => setProp(props => props.padding = val)} 
        />
      </div>
    );
  }

  return null;
};

export const ProductGridComponent = ({ source, product_ids, limit, colsDesktop, colsTablet, colsMobile, gap, showImage, showName, showPrice, showBadge, showButton, showViewAllBtn, viewAllBtnText, viewAllBtnBgColor, viewAllBtnTextColor, margin, padding, cardBgColor, cardRadius, titleColor, priceColor, buttonBgColor, buttonTextColor, buttonRadius, modalBgColor, modalTitleColor, modalPriceColor, modalButtonBgColor, modalButtonTextColor }) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { connectors: { connect, drag }, hasSelectedNode } = useNode((node) => ({
    hasSelectedNode: node.events.selected,
  }));
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const { slug, id, uuid } = useParams();
  const { catalogId, catalogUuid } = useCatalogEditor();
  
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchProds = async () => {
      setLoading(true);
      try {
        const isOfferParam = source === 'featured' ? '&is_offer=true' : '';
        const effectiveCatalogId = catalogId || id;
        const effectiveCatalogUuid = catalogUuid || uuid;
        let resp = null;
        
        // Obtener subdominio o slug si existe en la URL
        const hostname = window.location.hostname;
        let subPart = '';
        if (hostname && !hostname.startsWith('127.0.0.') && !hostname.startsWith('192.168.')) {
          subPart = hostname.split('.')[0];
        }
        
        // Try the editor endpoint first if catalogId/Uuid exists (apiFetch handles cookies)
        try {
          const catParam = effectiveCatalogId ? `&catalog_id=${effectiveCatalogId}` : effectiveCatalogUuid ? `&catalog_uuid=${effectiveCatalogUuid}` : '';
          resp = await apiFetch(`products?limit=${limit || 50}${isOfferParam}${catParam}`);
        } catch (err) {
          // Fallback a público si token expiró, no hay cookie, o falla
          const publicParam = effectiveCatalogUuid ? `&uuid=${effectiveCatalogUuid}` : effectiveCatalogId ? `&catalog_id=${effectiveCatalogId}` : slug ? `&slug=${slug}` : (subPart && subPart !== 'localhost' && subPart !== 'www') ? `&slug=${subPart}` : '';
          resp = await apiFetch(`public/products?limit=${limit || 50}${isOfferParam}${publicParam}`);
        }

        if (resp && resp.success && Array.isArray(resp.data)) {
          let data = resp.data;
          if (source === 'manual' && product_ids?.length > 0) {
            data = data.filter(p => product_ids.includes(p.id));
          } else if (source === 'manual') {
            data = [];
          }
          setProducts(data);
        } else {
          setProducts([]);
        }
      } catch (e) {
        console.error("Error cargando productos en Grid:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchProds();
  }, [source, product_ids, limit, catalogId, catalogUuid, uuid, id, slug]);

  // Construct responsive classes manually since Tailwind classes can't be purely dynamic
  const getGridCols = () => {
    const mobile = colsMobile === '1' ? 'grid-cols-1' : 'grid-cols-2';
    const tablet = `md:grid-cols-${colsTablet}`;
    const desktop = `lg:grid-cols-${colsDesktop}`;
    return `${mobile} ${tablet} ${desktop}`;
  };

  const isProductOutOfStock = (p) => {
    if (p.status === 'out_of_stock') return true;
    if (p.status === 'available') return false;
    return p.stock !== null && p.stock !== undefined && p.stock !== '' && Number(p.stock) <= 0;
  };

  const isProductLowStock = (p) => {
    return p.stock !== null && p.stock !== undefined && p.stock !== '' && Number(p.stock) > 0 && Number(p.stock) <= 5;
  };

  return (
    <div 
      ref={(ref) => connect(drag(ref))}
      style={{ margin, padding }}
      className={`relative w-full transition-all duration-200 ${hasSelectedNode ? 'ring-2 ring-primary ring-inset shadow-lg z-10' : (enabled ? 'hover:ring-1 hover:ring-primary/50 hover:ring-inset' : '')}`}
    >
      {loading ? (
        <div className="w-full py-10 flex justify-center items-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="w-full py-10 text-center text-gray-500 border border-dashed rounded-lg bg-gray-50">
          No hay productos que mostrar. Verifica la configuración en el panel.
        </div>
      ) : (
        <div className={`grid ${getGridCols()} ${gap}`}>
          {products.map(p => {
            const outOfStock = isProductOutOfStock(p);
            const lowStock = isProductLowStock(p);

            return (
              <div 
                key={p.id} 
                className="border border-gray-100 overflow-hidden group hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer" 
                style={{ backgroundColor: cardBgColor, borderRadius: cardRadius }}
                onClick={() => { setSelectedProduct(p); setIsModalOpen(true); }}
              >
                {showImage && (
                  <div className="relative aspect-square bg-gray-50 overflow-hidden">
                    {p.image_url ? (
                      <img src={p.image_url} alt={p.name} className="object-cover w-full h-full group-hover:scale-105 transition duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">Sin imagen</div>
                    )}
                    {showBadge && p.is_offer === 1 && (
                      <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">
                        OFERTA
                      </span>
                    )}
                    {/* Indicador de Stock con iconos limpios (sin emojis) */}
                    {outOfStock ? (
                      <span className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm flex items-center gap-1">
                        <FiAlertCircle className="text-xs" /> Agotado
                      </span>
                    ) : lowStock ? (
                      <span className="absolute top-2 right-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm flex items-center gap-1">
                        <FiClock className="text-xs" /> Últimas {p.stock} uds
                      </span>
                    ) : (
                      <span className="absolute top-2 right-2 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm flex items-center gap-1">
                        <FiCheckCircle className="text-xs" /> Disponible
                      </span>
                    )}
                  </div>
                )}
                <div className="p-4 text-center">
                  {showName && <h4 className="font-bold text-sm line-clamp-2 min-h-[40px] leading-tight" style={{ color: titleColor }}>{p.name}</h4>}
                  {showPrice && (
                    <div className="mt-2">
                      {p.is_offer ? (
                        <div className="flex justify-center gap-2 items-center">
                          <span className="text-gray-400 line-through text-xs">${parseFloat(p.price).toFixed(2)}</span>
                          <span className="font-bold" style={{ color: priceColor }}>${parseFloat(p.offer_price).toFixed(2)}</span>
                        </div>
                      ) : (
                        <span className="font-bold" style={{ color: priceColor }}>${parseFloat(p.price).toFixed(2)}</span>
                      )}
                    </div>
                  )}
                  {showButton && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!outOfStock) addToCart(p);
                      }}
                      disabled={outOfStock}
                      className={`mt-4 w-full text-xs font-bold py-2.5 transition flex items-center justify-center gap-1.5 hover:opacity-90 ${outOfStock ? 'bg-gray-400 cursor-not-allowed text-white' : ''}`}
                      style={{ 
                        backgroundColor: outOfStock ? undefined : buttonBgColor, 
                        color: outOfStock ? undefined : buttonTextColor,
                        borderRadius: buttonRadius 
                      }}
                    >
                      <FiShoppingCart className="text-sm" />
                      {outOfStock ? 'Agotado' : 'Añadir al Carrito'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      
      {!loading && products.length > 0 && showViewAllBtn && (
        <div className="mt-8 flex justify-center w-full">
          <button 
            onClick={() => {
               if (slug) navigate(`/catalogo/${slug}/store`);
               else if (id) navigate(`/catalogs/${id}/store`);
               else {
                 const hostname = window.location.hostname;
                 let subPart = hostname.split('.')[0];
                 if (subPart && subPart !== 'localhost' && subPart !== 'www') {
                   navigate(`/store`);
                 }
               }
            }}
            className="px-6 py-3 font-bold rounded-lg shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5"
            style={{ backgroundColor: viewAllBtnBgColor, color: viewAllBtnTextColor, borderRadius: buttonRadius }}
          >
            {viewAllBtnText || "Ver todos los productos"}
          </button>
        </div>
      )}

      <ProductDetailsModal 
        product={selectedProduct} 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        modalBgColor={modalBgColor}
        titleColor={modalTitleColor}
        priceColor={modalPriceColor}
        buttonBgColor={modalButtonBgColor}
        buttonTextColor={modalButtonTextColor}
      />
    </div>
  );
};

ProductGridComponent.craft = {
  displayName: 'Grid de Productos',
  props: {
    source: 'all', 
    product_ids: [],
    limit: 12,
    colsDesktop: '4',
    colsTablet: '3',
    colsMobile: '2',
    gap: 'gap-4',
    showImage: true,
    showName: true,
    showPrice: true,
    showBadge: true,
    showButton: true,
    showViewAllBtn: false,
    viewAllBtnText: 'Ver todos los productos',
    viewAllBtnBgColor: '#000000',
    viewAllBtnTextColor: '#ffffff',
    margin: '0px',
    padding: '0px',
    cardBgColor: 'var(--background)',
    cardRadius: '8px',
    titleColor: 'var(--text)',
    priceColor: 'var(--primary)',
    buttonBgColor: 'var(--primary)',
    buttonTextColor: '#ffffff',
    buttonRadius: '4px',
    modalBgColor: '#ffffff',
    modalTitleColor: '#111827',
    modalPriceColor: 'var(--primary)',
    modalButtonBgColor: 'var(--primary)',
    modalButtonTextColor: '#ffffff'
  },
  related: {
    settings: ProductGridSettings
  }
};
