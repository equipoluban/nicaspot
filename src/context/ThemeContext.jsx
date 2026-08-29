import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiFetch } from '../services/api';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

const defaultTheme = {
  primary: '#3b82f6',
  secondary: '#1f2937',
  accent: '#f59e0b',
  background: '#ffffff',
  text: '#111827',
  textMuted: '#6b7280',
  border: '#e5e7eb',
  success: '#10b981',
  error: '#ef4444',
  fontFamily: 'Inter, sans-serif',
  borderRadius: '8px'
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(defaultTheme);
  const [savedThemes, setSavedThemes] = useState([]);

  useEffect(() => {
    const pathname = window.location.pathname;
    // Aplicar variables CSS al root o al contenedor del canvas del editor
    const isEditor = pathname.includes('/catalogs/edit');
    const isStoreFront = pathname.includes('/store') || pathname.includes('/catalogo/') || pathname.startsWith('/order/');
    
    // Si no estamos ni en el editor ni en la tienda, no inyectar variables globales
    // para no dañar los colores del dashboard (que usa Tailwind por defecto).
    if (!isEditor && !isStoreFront) {
      return;
    }

    const root = isEditor ? (document.getElementById('catalog-theme-root') || document.documentElement) : document.documentElement;
    
    // Si estamos en el editor, limpiamos el document.documentElement para que 
    // la interfaz del editor conserve sus colores corporativos de Tailwind por defecto.
    if (isEditor && root.id === 'catalog-theme-root') {
      Object.keys(theme).forEach(key => {
        const cssVar = '--' + key.replace(/([A-Z])/g, "-$1").toLowerCase();
        document.documentElement.style.removeProperty(cssVar);
      });
    }

    Object.keys(theme).forEach(key => {
      // Convertir camelCase a kebab-case (ej. fontFamily -> --font-family)
      const cssVar = '--' + key.replace(/([A-Z])/g, "-$1").toLowerCase();
      root.style.setProperty(cssVar, theme[key]);
    });
  }, [theme]);

  const loadSavedThemes = async () => {
    try {
      const resp = await apiFetch('themes');
      if (resp.success) {
        setSavedThemes(resp.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const applyTheme = (themeData) => {
    setTheme({ ...defaultTheme, ...themeData });
  };

  const saveCurrentTheme = async (name) => {
    try {
      const resp = await apiFetch('themes', 'POST', { name, theme_data: theme });
      if (resp.success) {
        loadSavedThemes();
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, savedThemes, loadSavedThemes, applyTheme, saveCurrentTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
