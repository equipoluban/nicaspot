import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Guarda de ruta por rol. Requiere sesión iniciada y que el rol del usuario
 * esté dentro de `allow`.
 *
 *   <RoleRoute allow={['admin', 'auditor']}>
 *     <UserManagement />
 *   </RoleRoute>
 */
const RoleRoute = ({ allow = [], children, redirectTo = '/catalogs' }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Cargando...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allow.includes(user.role)) {
    return <Navigate to={redirectTo} replace />;
  }

  return children;
};

export default RoleRoute;
