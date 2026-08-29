import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * HtmlTemplateRenderer
 * Toma una plantilla HTML pura y permite inyectar datos del catálogo usando manipulación del DOM
 * o renderizando componentes React dentro de contenedores específicos de la plantilla.
 */
const HtmlTemplateRenderer = ({ catalog, onAddToCart }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || !catalog?.html_template_content) return;

    // 1. Inyectar el HTML crudo
    let html = catalog.html_template_content;
    
    // Reemplazos simples de texto
    html = html.replace(/{{catalog\.name}}/g, catalog.name || 'Mi Catálogo');
    html = html.replace(/{{catalog\.phone}}/g, catalog.phone || '');
    html = html.replace(/{{catalog\.description}}/g, catalog.description || '');

    containerRef.current.innerHTML = html;

    // 2. Montar componentes React (ej. Grid de Productos) en contenedores específicos
    // Si la plantilla define un <div id="product-grid-container"></div>
    const productsContainer = containerRef.current.querySelector('#product-grid-container');
    
    if (productsContainer && catalog.products) {
      const root = createRoot(productsContainer);
      root.render(
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {catalog.products.map(product => (
            <div key={product.id} className="bg-white rounded-lg shadow p-4 flex flex-col group relative overflow-hidden cursor-pointer hover:shadow-lg transition">
              <div className="w-full h-48 bg-gray-100 rounded-md overflow-hidden mb-4 relative">
                {product.images && product.images.length > 0 ? (
                  <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">Sin imagen</div>
                )}
              </div>
              <h3 className="font-bold text-gray-800 text-lg mb-1">{product.name}</h3>
              <p className="text-gray-500 text-sm mb-3 line-clamp-2 flex-grow">{product.description}</p>
              <div className="flex justify-between items-center mt-auto">
                <span className="font-bold text-primary">${product.price}</span>
                <button 
                  onClick={(e) => { e.stopPropagation(); onAddToCart && onAddToCart(product, 1); }}
                  className="bg-primary hover:bg-primary/90 text-white rounded-full p-2"
                >
                  <span className="material-symbols-outlined text-[18px]">add_shopping_cart</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      );
    }
  }, [catalog, onAddToCart]);

  return <div ref={containerRef} className="w-full min-h-screen" />;
};

export default HtmlTemplateRenderer;
