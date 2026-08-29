import React, { createContext, useContext, useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

const CartContext = createContext();

const SOCKET_URL = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : '/';

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState(() => {
        const saved = localStorage.getItem('nicaspot_cart');
        return saved ? JSON.parse(saved) : [];
    });
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [socket, setSocket] = useState(null);

    // Guardar en localStorage cada vez que cambie
    useEffect(() => {
        localStorage.setItem('nicaspot_cart', JSON.stringify(cartItems));
    }, [cartItems]);

    // Conectar a Socket.io
    useEffect(() => {
        const newSocket = io(SOCKET_URL, {
            transports: ['websocket', 'polling'],
            reconnectionAttempts: 3,
            reconnectionDelay: 2000,
            timeout: 5000
        });
        setSocket(newSocket);

        newSocket.on('connect_error', () => {
            // Silenciar errores de conexión si el socket está en reconexión
        });

        // Escuchar actualizaciones de stock globales
        newSocket.on('stock_updated', ({ productId, quantityChanged }) => {
            // Verificamos si tenemos este producto en el carrito
            setCartItems(prev => {
                const item = prev.find(i => i.id === productId);
                if (item) {
                    // Si el servidor avisa que el stock cambió, idealmente el backend
                    // enviaría el nuevo 'stock_total' en lugar de quantityChanged.
                    // Para evitar que el usuario tenga en el carrito más del stock, 
                    // deberíamos re-validar con el servidor. Por ahora, mostraremos un aviso.
                    toast.error(`Atención: El stock de ${item.name} ha cambiado.`);
                }
                return prev;
            });
        });

        return () => newSocket.close();
    }, []);

    const addToCart = (product, quantity = 1) => {
        setCartItems(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                // Verificar si hay stock suficiente
                if (existing.quantity + quantity > (product.stock || 999)) {
                    toast.error(`No hay suficiente stock de ${product.name}`);
                    return prev;
                }
                toast.success('Cantidad actualizada en el carrito');
                return prev.map(item => 
                    item.id === product.id 
                        ? { ...item, quantity: item.quantity + quantity }
                        : item
                );
            }
            toast.success(`${product.name} agregado al carrito`);
            return [...prev, { ...product, quantity }];
        });
        setIsCartOpen(true);
    };

    const removeFromCart = (productId) => {
        setCartItems(prev => prev.filter(item => item.id !== productId));
        toast.success('Producto eliminado del carrito');
    };

    const updateQuantity = (productId, quantity) => {
        if (quantity <= 0) {
            removeFromCart(productId);
            return;
        }
        setCartItems(prev => prev.map(item => {
            if (item.id === productId) {
                if (quantity > (item.stock || 999)) {
                    toast.error(`Stock máximo alcanzado para ${item.name}`);
                    return item;
                }
                return { ...item, quantity };
            }
            return item;
        }));
    };

    const clearCart = () => {
        setCartItems([]);
        toast.success('Carrito vaciado');
    };

    const subtotal = cartItems.reduce((acc, item) => acc + (parseFloat(item.price) * item.quantity), 0);
    const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);

    return (
        <CartContext.Provider value={{
            cartItems,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            isCartOpen,
            setIsCartOpen,
            subtotal,
            totalItems
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
