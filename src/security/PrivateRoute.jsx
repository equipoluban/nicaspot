import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();

  // Mientras estamos cargando, no mostramos nada
  if (loading) {
    return <div>Cargando...</div>;
  }

  // Si no está autenticado, redirige a login
  return user ? children : <Navigate to="/login" />;
};

export default PrivateRoute;
