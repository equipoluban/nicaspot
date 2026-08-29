import React, { createContext, useContext } from 'react';

/**
 * DeviceContext – provee el dispositivo activo del editor a todos los componentes craft.
 * Fuera del editor (catálogo publicado) el valor es siempre 'desktop' (se usa CSS normal).
 */
const DeviceContext = createContext('desktop');

export const DeviceProvider = ({ device, children }) => (
  <DeviceContext.Provider value={device || 'desktop'}>
    {children}
  </DeviceContext.Provider>
);

/**
 * Hook para leer el dispositivo activo del editor.
 * Retorna: 'desktop' | 'tablet' | 'mobile'
 */
export const useDevice = () => useContext(DeviceContext);
