/**
 * responsiveProps.js
 * Utilidades para manejar props que tienen valores distintos por dispositivo.
 *
 * Estructura de un prop responsivo:
 *   { desktop: 'center', tablet: 'center', mobile: 'left' }
 *
 * Si el prop es un valor simple (string/number), se trata como valor "desktop" universal
 * para compatibilidad con catálogos guardados en el formato antiguo.
 */

/**
 * Obtiene el valor de un prop para el dispositivo activo.
 * Con fallback: mobile → tablet → desktop → valor directo
 */
export const getResponsiveValue = (prop, device = 'desktop') => {
  if (prop === null || prop === undefined) return undefined;

  // Si NO es un objeto con claves de dispositivo, es el formato antiguo → devolver tal cual
  if (typeof prop !== 'object' || Array.isArray(prop)) return prop;
  if (!('desktop' in prop) && !('mobile' in prop) && !('tablet' in prop)) return prop;

  // Fallback: mobile → tablet → desktop
  if (device === 'mobile') {
    return prop.mobile ?? prop.tablet ?? prop.desktop;
  }
  if (device === 'tablet') {
    return prop.tablet ?? prop.desktop;
  }
  return prop.desktop;
};

/**
 * Inicializa un prop responsivo desde un valor simple o desde un objeto ya responsivo.
 * Útil al migrar props viejos al nuevo formato.
 */
export const toResponsiveProp = (value) => {
  if (value !== null && typeof value === 'object' && ('desktop' in value || 'mobile' in value || 'tablet' in value)) {
    // Ya tiene formato responsivo, completar claves faltantes
    return {
      desktop: value.desktop ?? '',
      tablet: value.tablet ?? value.desktop ?? '',
      mobile: value.mobile ?? value.tablet ?? value.desktop ?? '',
    };
  }
  // Valor simple: aplica a todos los dispositivos como base
  const base = value ?? '';
  return { desktop: base, tablet: base, mobile: base };
};

/**
 * Actualiza SOLO el valor del dispositivo activo dentro de un prop responsivo.
 * Retorna el nuevo objeto { desktop, tablet, mobile }.
 */
export const updateResponsiveProp = (currentProp, device, newValue) => {
  const current = toResponsiveProp(currentProp);
  return { ...current, [device]: newValue };
};

/**
 * Helper para usar en setProp de craftjs.
 * Ejemplo:
 *   setResponsiveProp(setProp, 'textAlign', device, 'center')
 */
export const setResponsiveProp = (setProp, propName, device, newValue) => {
  setProp((props) => {
    const current = toResponsiveProp(props[propName]);
    props[propName] = { ...current, [device]: newValue };
  });
};
