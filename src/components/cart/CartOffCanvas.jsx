import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { FiX, FiTrash2, FiMinus, FiPlus, FiShoppingBag } from 'react-icons/fi';
import { apiFetch } from '../../services/api';
import toast from 'react-hot-toast';

export const CartOffCanvas = () => {
    const { cartItems, isCartOpen, setIsCartOpen, updateQuantity, removeFromCart, subtotal, clearCart, totalItems } = useCart();
    const [isProcessing, setIsProcessing] = useState(false);
    const [step, setStep] = useState(1); // 1 = Cart, 2 = Form
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        address: '',
        notes: ''
    });

    // Resetear el form al cerrar el carrito
    const handleCloseCart = () => {
        setIsCartOpen(false);
        setTimeout(() => setStep(1), 300);
    };

    if (!isCartOpen) {
        return totalItems > 0 ? (
            <button 
                onClick={() => setIsCartOpen(true)}
                className="fixed bottom-6 right-6 z-[9999] bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-2xl transition-transform hover:scale-110 flex items-center justify-center animate-bounce"
            >
                <FiShoppingBag className="w-6 h-6" />
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center border-2 border-white">
                    {totalItems > 99 ? '99+' : totalItems}
                </span>
            </button>
        ) : null;
    }

    const handleCheckout = async (e) => {
        e.preventDefault(); // Si viene de un formulario
        if (cartItems.length === 0) return;
        if (!formData.name || !formData.phone || !formData.address) {
            toast.error('Por favor completa todos los campos requeridos.');
            return;
        }
        
        setIsProcessing(true);
        try {
            // 1. Obtener settings para saber el numero de whatsapp
            const settingsResp = await apiFetch('settings');
            const settings = settingsResp.success ? settingsResp.data : null;
            let whatsappNumber = settings?.store?.phone || '+50580000000';
            
            // 2. Crear pedido en la base de datos MySQL (Node.js)
            const orderPayload = {
                customer_name: formData.name,
                customer_phone: formData.phone,
                customer_email: '',
                customer_address: formData.address,
                notes: formData.notes,
                items: cartItems.map(item => ({ id: item.id, name: item.name, price: item.price, quantity: item.quantity })),
                subtotal: subtotal,
                total: subtotal,
                payment_method: 'whatsapp'
            };

            const orderResp = await apiFetch('orders', 'POST', orderPayload);
            
            if (!orderResp.success) {
                toast.error(orderResp.message || 'Error al procesar el pedido. Verifica el stock.');
                setIsProcessing(false);
                return;
            }

            const orderId = orderResp.data.order_number;

            // 3. Generar mensaje de WhatsApp
            let message = `*NUEVO PEDIDO (${orderId})*\n\n`;
            message += `*Cliente:* ${formData.name}\n`;
            message += `*Teléfono:* ${formData.phone}\n`;
            message += `*Dirección:* ${formData.address}\n`;
            if (formData.notes) {
                message += `*Notas:* ${formData.notes}\n`;
            }
            message += `\n*PRODUCTOS:*\n`;
            cartItems.forEach(item => {
                message += `- ${item.quantity}x ${item.name} - $${(item.price * item.quantity).toFixed(2)}\n`;
            });
            message += `\n*TOTAL: $${subtotal.toFixed(2)}*\n\n`;
            message += `¡Hola! Me gustaría confirmar este pedido.`;

            const encodedMessage = encodeURIComponent(message);
            const whatsappUrl = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodedMessage}`;
            
            toast.success('Pedido registrado. Redirigiendo a WhatsApp...');
            
            // Limpiar carrito y abrir whatsapp
            clearCart();
            setIsCartOpen(false);
            window.open(whatsappUrl, '_blank');

        } catch (error) {
            console.error('Error en checkout:', error);
            toast.error('Ocurrió un error al procesar el pedido.');
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[999999] flex justify-end">
            {/* Overlay oscuro */}
            <div 
                className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
                onClick={handleCloseCart}
            />
            
            {/* Panel lateral */}
            <div className="relative w-full max-w-md h-full bg-white shadow-2xl flex flex-col animate-slide-in-right">
                
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b">
                    <div className="flex items-center gap-2">
                        {step === 2 && (
                            <button 
                                onClick={() => setStep(1)}
                                className="mr-2 text-gray-500 hover:text-gray-800"
                                title="Volver al carrito"
                            >
                                ← Atrás
                            </button>
                        )}
                        <FiShoppingBag className="text-xl" />
                        <h2 className="text-xl font-bold">{step === 1 ? `Tu Carrito (${cartItems.length})` : 'Datos de Envío'}</h2>
                    </div>
                    <button 
                        onClick={handleCloseCart}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <FiX className="text-xl text-gray-600" />
                    </button>
                </div>

                {/* Contenido Principal */}
                <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                    {step === 1 ? (
                        cartItems.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-gray-500">
                                <FiShoppingBag className="text-6xl mb-4 text-gray-300" />
                                <p className="text-lg">Tu carrito está vacío</p>
                                <button 
                                    onClick={handleCloseCart}
                                    className="mt-4 text-blue-600 font-medium hover:underline"
                                >
                                    Continuar Comprando
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {cartItems.map((item) => (
                                    <div key={item.id} className="flex gap-4 border-b pb-4">
                                        <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                            <img 
                                                src={item.image_url || 'https://placehold.co/150'} 
                                                alt={item.name} 
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div className="flex-1 flex flex-col justify-between">
                                            <div>
                                                <h3 className="font-medium text-gray-900 line-clamp-2">{item.name}</h3>
                                                <p className="text-blue-600 font-bold mt-1">${parseFloat(item.price).toFixed(2)}</p>
                                            </div>
                                            <div className="flex items-center justify-between mt-2">
                                                <div className="flex items-center border rounded-md">
                                                    <button 
                                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                        className="p-1 hover:bg-gray-100 text-gray-600"
                                                    >
                                                        <FiMinus />
                                                    </button>
                                                    <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                                                    <button 
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                        className="p-1 hover:bg-gray-100 text-gray-600"
                                                    >
                                                        <FiPlus />
                                                    </button>
                                                </div>
                                                <button 
                                                    onClick={() => removeFromCart(item.id)}
                                                    className="text-red-500 hover:text-red-700 p-1"
                                                    title="Eliminar"
                                                >
                                                    <FiTrash2 />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )
                    ) : (
                        <form id="checkout-form" onSubmit={handleCheckout} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre Completo *</label>
                                <input 
                                    type="text" 
                                    required
                                    className="w-full border border-gray-300 rounded p-2 focus:ring-blue-500 focus:border-blue-500" 
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono *</label>
                                <input 
                                    type="tel" 
                                    required
                                    className="w-full border border-gray-300 rounded p-2 focus:ring-blue-500 focus:border-blue-500" 
                                    value={formData.phone}
                                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Dirección de Envío *</label>
                                <textarea 
                                    required
                                    rows="3"
                                    className="w-full border border-gray-300 rounded p-2 focus:ring-blue-500 focus:border-blue-500" 
                                    value={formData.address}
                                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                                ></textarea>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Notas (Opcional)</label>
                                <textarea 
                                    rows="2"
                                    className="w-full border border-gray-300 rounded p-2 focus:ring-blue-500 focus:border-blue-500" 
                                    placeholder="Instrucciones especiales para la entrega"
                                    value={formData.notes}
                                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                                ></textarea>
                            </div>
                        </form>
                    )}
                </div>

                {/* Footer Totales */}
                {cartItems.length > 0 && (
                    <div className="border-t p-4 bg-gray-50">
                        <div className="flex justify-between text-lg font-bold mb-4 text-gray-900">
                            <span>Subtotal:</span>
                            <span>${subtotal.toFixed(2)}</span>
                        </div>
                        {step === 1 ? (
                            <button 
                                onClick={() => setStep(2)}
                                className="w-full text-white font-bold py-3 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors"
                            >
                                Proceder al Checkout
                            </button>
                        ) : (
                            <button 
                                type="submit"
                                form="checkout-form"
                                disabled={isProcessing}
                                className={`w-full text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors ${isProcessing ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'}`}
                            >
                                {isProcessing ? 'Procesando...' : 'Confirmar y Enviar a WhatsApp'}
                            </button>
                        )}
                        
                        {step === 1 && (
                            <div className="mt-3 text-center">
                                <button 
                                    onClick={clearCart}
                                    className="text-sm text-gray-500 hover:text-red-500 transition-colors"
                                >
                                    Vaciar Carrito
                                </button>
                            </div>
                        )}
                    </div>
                )}
                
            </div>
            <style>{`
                @keyframes slideInRight {
                    from { transform: translateX(100%); }
                    to { transform: translateX(0); }
                }
                .animate-slide-in-right {
                    animation: slideInRight 0.3s ease-out forwards;
                }
            `}</style>
        </div>
    );
};
