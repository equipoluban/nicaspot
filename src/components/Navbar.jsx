import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AiOutlineClose,
  AiOutlineMenu,
  AiOutlineShoppingCart,
  AiOutlineUser,
  AiOutlineBell
} from "react-icons/ai";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { getNotifications, markNotificationAsRead } from "../services/notifications";
import logo from "../assets/logo-white.png";

const Navbar = () => {
  const { totalItems, setIsCartOpen } = useCart();
  const {
    user,
    logout,
    isUserMenuOpen,
    setIsUserMenuOpen,
    sidebarShow,
    setSidebarShow,
    isMobile,
  } = useAuth();
  
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  const handleImageError = (e) => {
    e.target.onerror = null;
    e.target.src = "/default-profile.png";
    e.target.className = "w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white";
    e.target.innerText = user?.email?.charAt(0).toUpperCase() || "U";
  };

  // Obtener notificaciones
  useEffect(() => {
    if (!user) return;
    
    const fetchNotifications = async () => {
      try {
        const notifs = await getNotifications(user.uid);
        setNotifications(notifs);
        setUnreadCount(notifs.filter(n => !n.read).length);
      } catch (error) {
        console.error("Error fetching notifications:", error);
      }
    };
    
    fetchNotifications();
    
    // Configurar intervalo para actualizar notificaciones cada minuto
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [user]);

  // Manejar clic en notificación
  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.read) {
        await markNotificationAsRead(notification.id);
        setUnreadCount(prev => prev - 1);
      }
      
      if (notification.link) {
        navigate(notification.link);
      }
      
      setShowNotifications(false);
    } catch (error) {
      console.error("Error handling notification:", error);
    }
  };

  // Formatear fecha de notificación
  const formatNotificationDate = (date) => {
    if (!date) return '';
    
    const notificationDate = date.toDate ? date.toDate() : new Date(date);
    const now = new Date();
    const diffInHours = Math.floor((now - notificationDate) / (1000 * 60 * 60));
    
    if (diffInHours < 24) {
      return notificationDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return notificationDate.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  return (
    <nav className="bg-surface shadow-sm py-3 px-margin-mobile md:px-margin-desktop flex justify-between items-center sticky top-0 z-40 lg:ml-[280px]">
      {/* Logo y menú hamburguesa */}
      <div className="flex items-center space-x-4">
        {/* {isMobile && user && (
          <button
            onClick={() => setSidebarShow(!sidebarShow)}
            className="md:hidden text-[#06123B] ml-4"
            aria-label={sidebarShow ? "Cerrar menú" : "Abrir menú"}
          >
            {sidebarShow ? (
              <AiOutlineClose size={24} />
            ) : (
              <AiOutlineMenu size={24} />
            )}
          </button>
        )} */}

        {/*
        <Link to="/catalogs" className="flex items-center">
          <img src={logo} alt="Logo Mi Tienda" className="h-16 w-auto mr-2" />
        </Link>
        */}
      </div>

      {/* Menú de usuario y carrito */}
      <div className="flex items-center space-x-4 md:space-x-6">
        {/* Ícono de notificaciones */}
        {user && (
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative hover:text-blue-500 transition-colors"
              aria-label="Notificaciones"
            >
              <AiOutlineBell size={24} className="text-gray-700" />
              {unreadCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>
            
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-72 md:w-96 bg-white rounded-md shadow-lg z-50 border border-gray-200 max-h-96 overflow-y-auto">
                <div className="p-2 border-b flex justify-between items-center">
                  <h3 className="font-medium">Notificaciones</h3>
                  <span className="text-sm text-gray-500">
                    {unreadCount > 0 ? `${unreadCount} sin leer` : 'Todas leídas'}
                  </span>
                </div>
                
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">
                    No tienes notificaciones
                  </div>
                ) : (
                  <div>
                    {notifications.map(notification => (
                      <div 
                        key={notification.id} 
                        className={`p-3 border-b cursor-pointer hover:bg-gray-50 ${!notification.read ? 'bg-blue-50' : ''}`}
                        onClick={() => handleNotificationClick(notification)}
                      >
                        <div className="flex justify-between items-start">
                          <h4 className="font-medium">{notification.title}</h4>
                          <span className="text-xs text-gray-500">
                            {formatNotificationDate(notification.createdAt?.toDate?.() || notification.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm mt-1">{notification.message}</p>
                        {notification.link && (
                          <p className="text-xs text-blue-500 mt-1">Haz clic para ver más</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        
        {/* Ícono de carrito (Oculto a petición) */}
        {/*
        <button
          onClick={() => setIsCartOpen(true)}
          className="relative hover:text-blue-500 transition-colors"
          aria-label="Abrir carrito"
        >
          <AiOutlineShoppingCart size={24} className="text-gray-700" />
          {totalItems > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-bounce">
              {totalItems}
            </span>
          )}
        </button>
        */}

        {/* Menú de usuario */}
        {user ? (
          <div className="relative">
            <button
              className="flex items-center focus:outline-none"
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              aria-label="Menú de usuario"
            >
              {user.profileImageUrl ? (
                <img
                  src={user.profileImageUrl}
                  alt="Foto de perfil"
                  className="w-8 h-8 rounded-full object-cover border border-gray-200"
                  onError={handleImageError}
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white">
                  {user.email?.charAt(0).toUpperCase() || "U"}
                </div>
              )}
            </button>

            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                <Link
                  to="/profile"
                  className="block px-4 py-2 text-gray-800 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                  onClick={() => setIsUserMenuOpen(false)}
                >
                  Mi Perfil
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setIsUserMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-gray-800 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                >
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </nav>
  );
};

export default Navbar;