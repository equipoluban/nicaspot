import { createContext, useState, useContext, useEffect } from 'react';
import Swal from "sweetalert2";
import { apiFetch } from '../services/api';
import { clearCache } from '../utils/apiCache';
import { auth } from '../services/firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { roleCan, isAdminLevel, isReadOnly } from '../config/roles';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarShow, setSidebarShow] = useState(true);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const checkAuthStatus = async () => {
    try {
      const resp = await apiFetch('auth/me', { method: 'GET' });
      if (resp && resp.success && resp.data && resp.data.user) {
        setUser(resp.data.user);
      } else {
        setUser(null);
      }
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuthStatus();
  }, []);

  // Escuchar cierre de sesión en otras pestañas
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'nicaspot_logout') {
        if (user) {
          Swal.fire({
            icon: 'warning',
            title: 'Sesión Cerrada',
            text: 'Tu sesión ha sido cerrada en otra pestaña. Debes iniciar sesión nuevamente para acceder.',
            confirmButtonColor: '#667eea',
            confirmButtonText: 'Entendido',
            allowOutsideClick: false,
            allowEscapeKey: false,
          }).then(() => {
            setUser(null);
            clearCache();
            window.location.href = '/login';
          });
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [user]);

  // Función de login a la nueva API
  const login = async (email, password) => {
    try {
      const resp = await apiFetch('auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      
      if (resp.success) {
        const { user: loggedUser } = resp.data;
        if (loggedUser.status === 'suspended') {
          Swal.fire({
            icon: 'error',
            title: 'Cuenta suspendida',
            text: 'Tu cuenta ha sido suspendida. Por favor, contacta al administrador.',
          });
          setUser(null);
          return false;
        }
        if (resp.data.accountRestored) {
          Swal.fire({
            icon: 'success',
            title: '¡Bienvenido de vuelta!',
            text: 'Tu solicitud de eliminación de cuenta ha sido cancelada. Tus datos están a salvo.',
            confirmButtonColor: '#3085d6'
          });
        }
        
        clearCache(); // Limpiar caché en memoria para evitar datos residuales
        setUser(loggedUser);
        return true;
      }
    } catch (error) {
      console.error('Error al iniciar sesión:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error al iniciar sesión',
        text: error.message || 'Hubo un problema al intentar iniciar sesión.',
      });
      return false;
    }
  };

  // Función de registro
  const register = async (name, email, password) => {
    try {
      const resp = await apiFetch('auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password })
      });
      if (resp.success) {
        const { user: loggedUser } = resp.data;
        clearCache(); // Limpiar caché al registrar
        setUser(loggedUser);
        return true;
      }
    } catch (error) {
       console.error('Error al registrar:', error);
       Swal.fire({
        icon: 'error',
        title: 'Error de registro',
        text: error.message,
      });
      return false;
    }
  };

  // Función de login con Google
  const googleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const userGoogle = result.user;
      
      const resp = await apiFetch('auth/google', {
        method: 'POST',
        body: JSON.stringify({ 
          email: userGoogle.email, 
          name: userGoogle.displayName, 
          google_uid: userGoogle.uid,
          photo_url: userGoogle.photoURL
        })
      });
      
      if (resp.success) {
        const { user: loggedUser } = resp.data;
        if (loggedUser.status === 'suspended') {
          Swal.fire({
            icon: 'error',
            title: 'Cuenta suspendida',
            text: 'Tu cuenta ha sido suspendida. Por favor, contacta al administrador.',
          });
          setUser(null);
          return false;
        }

        if (resp.data.accountRestored) {
          Swal.fire({
            icon: 'success',
            title: '¡Bienvenido de vuelta!',
            text: 'Tu solicitud de eliminación de cuenta ha sido cancelada. Tus datos están a salvo.',
            confirmButtonColor: '#3085d6'
          });
        }
        
        clearCache(); // Limpiar caché en memoria para evitar datos residuales
        setUser(loggedUser);
        return true;
      } else {
         throw new Error(resp.message || "Error en el servidor");
      }
    } catch (error) {
      console.error('Error con Google login:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error de autenticación',
        text: error.message || 'Hubo un problema al intentar iniciar sesión con Google.',
      });
      return false;
    }
  };

  // --- Helpers de rol / permisos ---
  const hasRole = (...roles) => !!user && roles.flat().includes(user.role);
  const can = (permission) => !!user && roleCan(user.role, permission);
  const isAdmin = isAdminLevel(user?.role);
  const isAuditor = isReadOnly(user?.role);

  // Función de logout
  const logout = async () => {
    try {
      await apiFetch('auth/logout', { method: 'POST' });
    } catch (error) {
      console.error('Error en el logout: ', error);
    } finally {
      clearCache(); // Asegurar que no quede nada en caché
      setUser(null);
      localStorage.setItem('nicaspot_logout', Date.now().toString());
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, register, googleLogin, logout, loading, sidebarShow, setSidebarShow, isUserMenuOpen, setIsUserMenuOpen, isMobile, setIsMobile, checkAuthStatus, hasRole, can, isAdmin, isAuditor }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
