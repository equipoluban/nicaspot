// src/services/api.js
import { getCached, setCached, CACHE_TTL } from '../utils/apiCache';

export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Endpoints with caching (GET only). Key = url prefix, Value = TTL in ms.
const CACHED_ENDPOINTS = {
  'palettes':   CACHE_TTL.LONG,    // 5 min - rarely change
  'themes':     CACHE_TTL.LONG,    // 5 min - rarely change
  'catalogs':   CACHE_TTL.SHORT,   // 30s
  'categories': CACHE_TTL.SHORT,   // 30s
};

const getEndpointTTL = (endpoint) => {
  for (const [prefix, ttl] of Object.entries(CACHED_ENDPOINTS)) {
    if (endpoint.startsWith(prefix)) return ttl;
  }
  return null; // No caching
};

export const apiFetch = async (endpoint, methodOrOptions = {}, maybeBody = null) => {
  let options = {};
  if (typeof methodOrOptions === 'string') {
    options = {
      method: methodOrOptions,
      body: maybeBody
    };
  } else {
    options = { ...methodOrOptions };
  }

  // Auto-stringify body if it's an object and not FormData
  if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
    options.body = JSON.stringify(options.body);
  }

  // Ya no usamos el token del localStorage, se enviarán cookies HttpOnly
  const isGet = !options.method || options.method.toUpperCase() === 'GET';

  // Return from cache if this is a GET request to a cacheable endpoint
  if (isGet) {
    const ttl = getEndpointTTL(endpoint);
    if (ttl !== null) {
      const cacheKey = `apifetch:${endpoint}`;
      const cached = getCached(cacheKey);
      if (cached !== null) {
        return cached;
      }
    }
  }

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Si enviamos FormData (para subida de archivos), eliminamos el Content-Type
  // para que el navegador asigne uno automáticamente con el boundary
  if (options.body instanceof FormData) {
    delete headers['Content-Type'];
  }

  const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
    ...options,
    headers,
    credentials: 'include', // Enviar y recibir cookies HttpOnly
  });

  let data = null;
  const contentType = response.headers.get('content-type') || '';

  try {
    if (contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      try {
        data = JSON.parse(text);
      } catch {
        data = { success: false, message: response.status === 404 ? 'Recurso no encontrado' : 'Respuesta no válida del servidor.' };
      }
    }
  } catch {
    data = { success: false, message: 'Error procesando respuesta del servidor.' };
  }

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('nicaspot_google_auth');
      // No redirigir aquí - el router/AuthContext maneja la redirección
    }
    throw new Error(data?.message || 'Error en la petición al servidor.');
  }

  // Store in cache if cacheable
  if (isGet && data && data.success) {
    const ttl = getEndpointTTL(endpoint);
    if (ttl !== null) {
      setCached(`apifetch:${endpoint}`, data, ttl);
    }
  }

  return data;
};

export const downloadPdfInvoice = async (invoiceId, invoiceNumber) => {
    const response = await fetch(`${API_BASE_URL}/invoices/${invoiceId}/pdf`, {
        credentials: 'include'
    });
    if (!response.ok) throw new Error('No se pudo generar el archivo PDF de la factura.');
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Factura-${invoiceNumber || invoiceId}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
};
