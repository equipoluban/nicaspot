import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FiX, FiShoppingCart, FiAlertCircle, FiClock, FiCheckCircle, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';
import Slider from "react-slick";

export const ProductDetailsModal = ({ 
  product, isOpen, onClose, catalogSettings,
  modalBgColor = '#ffffff',
  titleColor = '#111827',
  priceColor = 'var(--primary)',
  buttonBgColor = 'var(--primary)',
  buttonTextColor = '#ffffff'
}) => {
  const { addToCart } = useCart();
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setActiveImage(0);
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, product]);

  if (!isOpen || !product) return null;

  const isProductOutOfStock = (p) => {
    if (catalogSettings?.stock?.allow_backorder) return false;
    if (p.status === 'out_of_stock') return true;
    if (p.status === 'available') return false;
    return p.stock !== null && p.stock !== undefined && p.stock !== '' && Number(p.stock) <= 0;
  };

  const isProductLowStock = (p) => {
    return p.stock !== null && p.stock !== undefined && p.stock !== '' && Number(p.stock) > 0 && Number(p.stock) <= 5;
  };

  const outOfStock = isProductOutOfStock(product);
  const lowStock = isProductLowStock(product);

  const images = product.images && product.images.length > 0 ? product.images : [product.image_url].filter(Boolean);

  const CustomPrevArrow = (props) => {
    const { onClick } = props;
    return (
      <button 
        type="button" 
        onClick={onClick} 
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 flex items-center justify-center bg-black/30 hover:bg-black/60 text-white rounded-full transition-all cursor-pointer backdrop-blur-sm"
        style={{ display: onClick === null ? 'none' : 'flex' }}
      >
        <FiChevronLeft size={24} className="ml-[-2px]" />
      </button>
    );
  };

  const CustomNextArrow = (props) => {
    const { onClick } = props;
    return (
      <button 
        type="button" 
        onClick={onClick} 
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 flex items-center justify-center bg-black/30 hover:bg-black/60 text-white rounded-full transition-all cursor-pointer backdrop-blur-sm"
        style={{ display: onClick === null ? 'none' : 'flex' }}
      >
        <FiChevronRight size={24} className="mr-[-2px]" />
      </button>
    );
  };

  const sliderSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    beforeChange: (current, next) => setActiveImage(next),
    prevArrow: <CustomPrevArrow />,
    nextArrow: <CustomNextArrow />
  };

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose} style={{ pointerEvents: 'auto' }}>
      <div 
        className="rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col md:flex-row relative animate-in zoom-in-95 duration-200"
        style={{ backgroundColor: modalBgColor }}
        onClick={e => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-white/80 backdrop-blur p-2 rounded-full text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors shadow-sm"
        >
          <FiX className="text-xl" />
        </button>

        {/* Imagen Section */}
        <div className="w-full md:w-1/2 bg-gray-50 relative min-h-[300px]">
          {product.is_offer === 1 && (
            <span className="absolute top-4 left-4 z-10 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded shadow-sm">
              OFERTA
            </span>
          )}
          
          {images.length > 1 ? (
            <div className="h-full w-full">
               <Slider {...sliderSettings} className="h-full">
                  {images.map((img, idx) => (
                    <div key={idx} className="h-full outline-none">
                      <img src={img} alt={`${product.name} ${idx+1}`} className="w-full h-[300px] md:h-[500px] object-cover" />
                    </div>
                  ))}
               </Slider>
            </div>
          ) : images.length === 1 ? (
            <img src={images[0]} alt={product.name} className="w-full h-full md:h-[500px] object-cover" />
          ) : (
            <div className="w-full h-full md:h-[500px] flex items-center justify-center text-gray-400">
              Sin imagen
            </div>
          )}
        </div>

        {/* Info Section */}
        <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col">
          <div className="mb-2 flex items-center gap-2 flex-wrap">
             {outOfStock ? (
                <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                  <FiAlertCircle /> Agotado
                </span>
              ) : lowStock ? (
                <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                  <FiClock /> Últimas {product.stock} uds
                </span>
              ) : (
                <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                  <FiCheckCircle /> Disponible
                </span>
              )}
          </div>

          <h2 className="text-2xl md:text-3xl font-bold mb-2" style={{ color: titleColor }}>{product.name}</h2>
          
          <div className="mb-6">
            {product.is_offer ? (
              <div className="flex items-center gap-3">
                <span className="text-gray-400 line-through text-lg">${parseFloat(product.price).toFixed(2)}</span>
                <span className="text-3xl font-bold" style={{ color: priceColor }}>${parseFloat(product.offer_price).toFixed(2)}</span>
              </div>
            ) : (
              <span className="text-3xl font-bold" style={{ color: priceColor }}>${parseFloat(product.price).toFixed(2)}</span>
            )}
          </div>

          <div className="prose prose-sm text-gray-600 mb-8 flex-1 overflow-y-auto">
            <h4 className="text-sm font-semibold text-gray-900 mb-2 uppercase tracking-wider">Descripción</h4>
            <p className="whitespace-pre-line">{product.description || "Sin descripción detallada."}</p>
          </div>

          <button 
            onClick={() => {
              if (!outOfStock) {
                addToCart(product);
                onClose();
              }
            }}
            disabled={outOfStock}
            className={`w-full py-4 rounded-lg font-bold text-lg flex items-center justify-center gap-2 transition-all ${
              outOfStock 
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                : 'shadow-lg hover:shadow-xl hover:-translate-y-0.5'
            }`}
            style={outOfStock ? {} : { backgroundColor: buttonBgColor, color: buttonTextColor }}
          >
            <FiShoppingCart className="text-xl" />
            {outOfStock ? 'Producto Agotado' : 'Añadir al Carrito'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
