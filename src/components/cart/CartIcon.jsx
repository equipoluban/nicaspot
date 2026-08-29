import React from 'react';
import { useCart } from '../../context/CartContext';
import { FiShoppingCart } from 'react-icons/fi';

export const CartIcon = () => {
    const { totalItems, setIsCartOpen } = useCart();

    return (
        <button 
            onClick={() => setIsCartOpen(true)}
            className="relative p-2 text-gray-700 hover:text-blue-600 transition-colors"
            aria-label="Abrir carrito"
        >
            <FiShoppingCart className="w-6 h-6" />
            {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white shadow-sm">
                    {totalItems > 99 ? '99+' : totalItems}
                </span>
            )}
        </button>
    );
};
