import React, { useState, useEffect } from 'react';
import { AiOutlineClose, AiOutlineDelete, AiOutlineShoppingCart, AiOutlineWhatsApp } from 'react-icons/ai';
import Swal from 'sweetalert2';
import { useCart } from '../context/CartContext';
import placeholderImage from '../assets/placeholder-image.jpg';
import { doc, getDoc, setDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';

const Cart = () => {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartTotal,
    loading: cartLoading,
    error: cartError,
    isCartOpen,
    closeCart,
    initialLoad,
    catalogData,
    loadCatalogData 
  } = useCart();

  const [localLoading, setLocalLoading] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState(null);

  // Efecto para obtener el número de WhatsApp del catálogo
  useEffect(() => {
    const loadWhatsappNumber = async () => {
      try {
        if (!cart.length) {
          setWhatsappNumber(null);
          return;
        }

        const currentCatalogId = cart[0]?.catalogId;
        if (!currentCatalogId) {
          setWhatsappNumber(null);
          return;
        }

        // Cargar datos del catálogo si no están cargados
        let catalogInfo = catalogData;
        if (!catalogData || catalogData.id !== currentCatalogId) {
          catalogInfo = await loadCatalogData(currentCatalogId);
        }

        // Obtener el número sin validación
        const number = catalogInfo?.phone || catalogInfo?.whatsappNumber || catalogInfo?.contactInfo?.phone;
        setWhatsappNumber(number || null);
      } catch (error) {
        console.error("Error al cargar número de WhatsApp:", error);
        setWhatsappNumber(null);
      }
    };

    loadWhatsappNumber();
  }, [cart, catalogData, loadCatalogData]);

  // Función para guardar el pedido en Firestore
  const saveOrderToHistory = async (cartItems, total, catalogId, catalogTitle) => {
    try {
      const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const orderData = {
        id: orderId,
        items: cartItems,
        total: total,
        catalogId: catalogId,
        catalogTitle: catalogTitle,
        createdAt: serverTimestamp(),
        status: 'pending'
      };

      // Guardar en Firestore (ajusta la colección según tu estructura)
      await setDoc(doc(db, 'orders', orderId), orderData);
      
      // También guardar en localStorage para el historial local
      const existingOrders = JSON.parse(localStorage.getItem('orderHistory') || '[]');
      const orderWithDate = {
        ...orderData,
        createdAt: new Date().toISOString()
      };
      existingOrders.unshift(orderWithDate);
      localStorage.setItem('orderHistory', JSON.stringify(existingOrders));

      return orderData;
    } catch (error) {
      console.error('Error guardando pedido:', error);
      throw error;
    }
  };

  // Generar el mensaje para WhatsApp
  const generateWhatsAppMessage = (order = null) => {
    let message = `¡Hola! Vi su catálogo "${catalogData?.title || ''}" en Nica Spot y estoy interesado en:\n\n`;
    
    cart.forEach((item) => {
      message += `--> *${item.name}*\n`;
      message += `   Precio: $${item.price.toFixed(2)}\n`;
      message += `   Cantidad: ${item.quantity}\n`;
      message += `   Subtotal: $${(item.price * item.quantity).toFixed(2)}\n\n`;
    });
    
    message += `--> *TOTAL: $${cartTotal.toFixed(2)}*\n\n`;
    
    if (order) {
      message += `Número de pedido: ${order.id}\n\n`;
    }
    
    message += `Por favor, necesito saber:\n`;
    message += `--> Disponibilidad de los productos\n`;
    message += `--> Métodos de pago aceptados\n`;
    message += `--> Costo de envío y tiempo de entrega\n\n`;
    message += `¡Gracias!`;
    
    return message;
  };

  // Manejar el checkout por WhatsApp
  const handleCheckout = async () => {
    if (cart.length === 0) {
      Swal.fire('Carrito vacío', 'No hay productos en el carrito', 'warning');
      return;
    }

    if (!whatsappNumber) {
      Swal.fire('Error', 'No se encontró un número de contacto para este catálogo', 'error');
      return;
    }

    try {
      setLocalLoading(true);
      
      // Guardar el pedido en el historial
      const order = await saveOrderToHistory(
        cart, 
        cartTotal, 
        cart[0]?.catalogId, 
        catalogData?.title || 'Catálogo'
      );

      // Generar mensaje de WhatsApp
      const message = generateWhatsAppMessage(order);
      
      // Limpiar y formatear el número de WhatsApp
      let cleanNumber = whatsappNumber.toString().replace(/[^+\d]/g, '');
      
      // Asegurarse de que el número tenga el formato correcto
      if (!cleanNumber.startsWith('+')) {
        // Si no tiene código de país, asumir Nicaragua (+505)
        if (cleanNumber.startsWith('505')) {
          cleanNumber = '+' + cleanNumber;
        } else if (cleanNumber.length === 8) {
          // Si es un número local de 8 dígitos
          cleanNumber = '+505' + cleanNumber;
        } else {
          // Para otros formatos, agregar el +
          cleanNumber = '+' + cleanNumber;
        }
      }
      
      // Codificar el mensaje para URL
      const encodedMessage = encodeURIComponent(message);
      
      // Crear el enlace de WhatsApp
      const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodedMessage}`;
      
      // Abrir WhatsApp en una nueva ventana
      window.open(whatsappUrl, '_blank');
      
      // Mostrar confirmación
      Swal.fire({
        title: '¡Redirigiendo a WhatsApp!',
        html: `
          <div class="text-center">
            <p class="mb-4">Tu pedido ha sido preparado y se abrirá WhatsApp para que lo envíes.</p>
            <p class="text-sm text-gray-600">Número: ${cleanNumber}</p>
          </div>
        `,
        icon: 'success',
        confirmButtonText: 'Entendido',
        timer: 3000
      });
      
      // Limpiar carrito después de un breve delay
      setTimeout(() => {
        clearCart();
        closeCart();
      }, 2000);
      
    } catch (error) {
      console.error('Error en checkout:', error);
      Swal.fire('Error', 'No se pudo completar el pedido', 'error');
    } finally {
      setLocalLoading(false);
    }
  };

  // Manejar error en imágenes
  const handleImageError = (e) => {
    e.target.onerror = null;
    e.target.src = placeholderImage;
  };

  // Vista de carga inicial
  if (initialLoad) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-end z-50">
        <div className="bg-white w-full max-w-md h-full flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  if (!isCartOpen) return null;

  const isLoading = cartLoading || localLoading;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-end z-50">
      <div className="bg-white w-full max-w-md h-full overflow-y-auto flex flex-col">
        {/* Encabezado */}
        <div className="p-4 border-b sticky top-0 bg-white z-10 shadow-sm">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold flex items-center">
              <AiOutlineShoppingCart className="mr-2" />
              Mi Carrito
            </h2>
            <button 
              onClick={closeCart}
              className="text-gray-500 hover:text-gray-700 text-2xl"
              disabled={isLoading}
              aria-label="Cerrar carrito"
            >
              <AiOutlineClose />
            </button>
          </div>
          {isLoading && (
            <div className="text-sm text-blue-500 mt-1">Procesando...</div>
          )}
        </div>
        
        {/* Mensaje de error */}
        {cartError && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4">
            <p>{cartError}</p>
          </div>
        )}
        
        {/* Contenido principal */}
        <div className="flex-1 p-4 overflow-y-auto">
          {cart.length === 0 ? (
            <div className="text-center py-8">
              <AiOutlineShoppingCart size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500 text-lg">Tu carrito está vacío</p>
              <button
                onClick={closeCart}
                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Seguir comprando
              </button>
            </div>
          ) : (
            <>
              {/* Lista de productos */}
              <div className="space-y-4">
                {cart.map((item) => (
                  <div key={`${item.id}-${item.quantity}`} className="flex border-b pb-4 last:border-0">
                    <div className="w-20 h-20 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden border">
                      <img
                        src={item.image || placeholderImage}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onError={handleImageError}
                      />
                    </div>
                    <div className="ml-4 flex-1">
                      <h3 className="font-medium text-gray-800">{item.name}</h3>
                      <p className="text-gray-600 text-sm">${item.price.toFixed(2)} c/u</p>
                      
                      <div className="flex items-center mt-2">
                        {/* Selector de cantidad */}
                        <div className="flex items-center">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-8 h-8 flex items-center justify-center border rounded-l-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                            disabled={item.quantity <= 1 || isLoading}
                          >
                            -
                          </button>
                          <span className="w-10 h-8 flex items-center justify-center border-t border-b bg-white text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center border rounded-r-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                            disabled={isLoading}
                          >
                            +
                          </button>
                        </div>
                        
                        {/* Eliminar producto */}
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="ml-auto text-red-500 hover:text-red-700 transition-colors p-1"
                          disabled={isLoading}
                        >
                          <AiOutlineDelete size={18} />
                        </button>
                      </div>
                      
                      <p className="text-right mt-1 font-medium text-gray-800">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Resumen y acciones */}
              <div className="border-t pt-4 mt-4">
                <div className="flex justify-between font-bold text-lg mb-4">
                  <span>Total:</span>
                  <span>${cartTotal.toFixed(2)}</span>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      Swal.fire({
                        title: '¿Vaciar carrito?',
                        text: 'Se eliminarán todos los productos',
                        icon: 'warning',
                        showCancelButton: true,
                        confirmButtonColor: '#d33',
                        cancelButtonColor: '#3085d6',
                        confirmButtonText: 'Sí, vaciar',
                        cancelButtonText: 'Cancelar'
                      }).then((result) => {
                        if (result.isConfirmed) {
                          clearCart();
                        }
                      });
                    }}
                    className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                    disabled={isLoading}
                  >
                    Vaciar Todo
                  </button>
                  
                  <button 
                    onClick={handleCheckout}
                    className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
                    disabled={isLoading || !whatsappNumber}
                    title={!whatsappNumber ? "No se encontró número de contacto" : ""}
                  >
                    <AiOutlineWhatsApp size={20} />
                    {isLoading ? 'Preparando...' : 'Comprar por WhatsApp'}
                  </button>
                </div>
                
                {!whatsappNumber && cart.length > 0 && (
                  <div className="bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700 p-4 mt-3">
                    <p className="font-medium">No se puede completar el pedido</p>
                    <p className="text-sm">
                      {catalogData?.phone 
                        ? `El número registrado es: ${catalogData.phone}`
                        : 'Este catálogo no tiene un número de contacto registrado'}
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Cart;
