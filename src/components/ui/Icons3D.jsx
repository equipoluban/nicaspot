import React from 'react';

/**
 * Colección de Iconos SVG 3D vectoriales profesionales de alta fidelidad.
 * Diseñados con capas volumétricas, gradientes de luz, reflejos especulares y sombras ambientales.
 */

// 🌐 1. Globo 3D (Dominios & Presencia Global)
export const IconGlobe3D = ({ size = 48, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
  >
    <defs>
      {/* Sombra suave inferior */}
      <radialGradient id="globe-shadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#0f172a" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
      </radialGradient>
      
      {/* Esfera principal 3D */}
      <radialGradient id="globe-sphere" cx="35%" cy="30%" r="65%">
        <stop offset="0%" stopColor="#60a5fa" />
        <stop offset="35%" stopColor="#3b82f6" />
        <stop offset="75%" stopColor="#1d4ed8" />
        <stop offset="100%" stopColor="#0f172a" />
      </radialGradient>

      {/* Brillo especular superior */}
      <linearGradient id="globe-specular" x1="20%" y1="10%" x2="50%" y2="50%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </linearGradient>

      {/* Anillo Orbital 3D */}
      <linearGradient id="globe-ring" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="50%" stopColor="#818cf8" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#c084fc" />
      </linearGradient>

      {/* Continentes / Paralelos */}
      <linearGradient id="globe-grid" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.4" />
      </linearGradient>
    </defs>

    {/* Sombra en el suelo */}
    <ellipse cx="32" cy="56" rx="22" ry="5" fill="url(#globe-shadow)" />

    {/* Parte trasera del anillo orbital */}
    <path
      d="M10 38 C 10 26, 54 18, 54 26"
      stroke="url(#globe-ring)"
      strokeWidth="3.5"
      strokeLinecap="round"
      opacity="0.5"
    />

    {/* Esfera Base 3D */}
    <circle cx="32" cy="30" r="20" fill="url(#globe-sphere)" />

    {/* Continentes y Líneas de Latitud/Longitud Estilizadas en 3D */}
    <g opacity="0.85">
      {/* Meridiano Central elíptico */}
      <ellipse cx="32" cy="30" rx="9" ry="19.5" stroke="url(#globe-grid)" strokeWidth="1.8" fill="none" />
      
      {/* Paralelo Superior */}
      <path d="M15.5 22 C 22 28, 42 28, 48.5 22" stroke="url(#globe-grid)" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      
      {/* Ecuador Curvo 3D */}
      <path d="M12 30 C 20 37, 44 37, 52 30" stroke="url(#globe-grid)" strokeWidth="2" strokeLinecap="round" fill="none" />
      
      {/* Paralelo Inferior */}
      <path d="M16 38 C 22 43, 42 43, 48 38" stroke="url(#globe-grid)" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </g>

    {/* Brillo de Luz Especular en la Esfera */}
    <ellipse cx="26" cy="18" rx="8" ry="4" transform="rotate(-25 26 18)" fill="url(#globe-specular)" />
    
    {/* Parte frontal del anillo orbital brillante */}
    <path
      d="M54 26 C 54 36, 10 44, 10 38"
      stroke="url(#globe-ring)"
      strokeWidth="4"
      strokeLinecap="round"
    />

    {/* Partícula satélite brillante flotante */}
    <circle cx="49" cy="34" r="3.2" fill="#38bdf8" />
    <circle cx="49" cy="34" r="1.8" fill="#ffffff" />
  </svg>
);

// 🛡️ 2. Escudo 3D (Certificados SSL & Seguridad)
export const IconShield3D = ({ size = 48, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
  >
    <defs>
      <radialGradient id="shield-shadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#064e3b" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#064e3b" stopOpacity="0" />
      </radialGradient>

      {/* Lado Izquierdo Iluminado */}
      <linearGradient id="shield-left" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#34d399" />
        <stop offset="40%" stopColor="#10b981" />
        <stop offset="100%" stopColor="#059669" />
      </linearGradient>

      {/* Lado Derecho Biselado Sombreado */}
      <linearGradient id="shield-right" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#10b981" />
        <stop offset="50%" stopColor="#047857" />
        <stop offset="100%" stopColor="#064e3b" />
      </linearGradient>

      {/* Borde Metálico / Vidrio 3D */}
      <linearGradient id="shield-rim" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
        <stop offset="30%" stopColor="#6ee7b7" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#064e3b" stopOpacity="0.8" />
      </linearGradient>

      {/* Checkmark 3D */}
      <linearGradient id="shield-check" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#d1fae5" />
      </linearGradient>
    </defs>

    {/* Sombra en el suelo */}
    <ellipse cx="32" cy="56" rx="18" ry="4" fill="url(#shield-shadow)" />

    {/* Cuerpo del Escudo - Lado Izquierdo */}
    <path
      d="M32 10 L14 17 C14 34, 21 46, 32 52 L32 10 Z"
      fill="url(#shield-left)"
    />

    {/* Cuerpo del Escudo - Lado Derecho (Bisel 3D) */}
    <path
      d="M32 10 L50 17 C50 34, 43 46, 32 52 L32 10 Z"
      fill="url(#shield-right)"
    />

    {/* Borde exterior 3D */}
    <path
      d="M32 10 L14 17 C14 34, 21 46, 32 52 C43 46, 50 34, 50 17 L32 10 Z"
      stroke="url(#shield-rim)"
      strokeWidth="2.5"
      fill="none"
      strokeLinejoin="round"
    />

    {/* Resalte Especular Superior */}
    <path
      d="M17 18.5 L32 12.5 L47 18.5"
      stroke="#ffffff"
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.8"
    />

    {/* Checkmark Volumétrico Blanco Central */}
    <path
      d="M23 30 L29 36 L41 23"
      stroke="#047857"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.4"
    />
    <path
      d="M23 29 L29 35 L41 22"
      stroke="url(#shield-check)"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// ⚡ 3. Rayo 3D (Velocidad, Rendimiento & Redirección Rápida)
export const IconZap3D = ({ size = 48, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
  >
    <defs>
      <radialGradient id="zap-shadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#78350f" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#78350f" stopOpacity="0" />
      </radialGradient>

      {/* Cara frontal luminosa */}
      <linearGradient id="zap-front" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="30%" stopColor="#facc15" />
        <stop offset="100%" stopColor="#f59e0b" />
      </linearGradient>

      {/* Bisel / Extrusión 3D lateral */}
      <linearGradient id="zap-side" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#d97706" />
        <stop offset="50%" stopColor="#b45309" />
        <stop offset="100%" stopColor="#78350f" />
      </linearGradient>
    </defs>

    {/* Sombra en el suelo */}
    <ellipse cx="32" cy="56" rx="16" ry="4" fill="url(#zap-shadow)" />

    {/* Capa de Extrusión 3D (Grosor lateral hacia la derecha/abajo) */}
    <path
      d="M37 8 L18 33 L30 33 L25 56 L47 28 L34 28 Z"
      fill="url(#zap-side)"
      transform="translate(2.5, 2)"
    />

    {/* Rayo Frontal 3D */}
    <path
      d="M37 8 L18 33 L30 33 L25 56 L47 28 L34 28 Z"
      fill="url(#zap-front)"
      stroke="#fef9c3"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />

    {/* Resalte Especular Superior */}
    <path
      d="M36 10 L21 32 L31 32"
      stroke="#ffffff"
      strokeWidth="1.8"
      strokeLinecap="round"
      opacity="0.85"
    />

    {/* Destello / Chispa de energía flotante */}
    <circle cx="48" cy="18" r="2.5" fill="#fde047" />
    <circle cx="48" cy="18" r="1.2" fill="#ffffff" />
  </svg>
);

// 🏪 4. Tienda / Catálogo 3D (Comercio & Marcas)
export const IconStore3D = ({ size = 48, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
  >
    <defs>
      <radialGradient id="store-shadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#1e1b4b" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0" />
      </radialGradient>

      {/* Fachada 3D */}
      <linearGradient id="store-wall" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#f8fafc" />
        <stop offset="100%" stopColor="#cbd5e1" />
      </linearGradient>

      {/* Toldo Rayas Azules 3D */}
      <linearGradient id="awning-blue" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#3b82f6" />
        <stop offset="100%" stopColor="#1d4ed8" />
      </linearGradient>

      {/* Toldo Rayas Blancas 3D */}
      <linearGradient id="awning-white" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#e2e8f0" />
      </linearGradient>

      {/* Vidrio del escaparate con reflejo */}
      <linearGradient id="store-glass" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#0284c7" stopOpacity="0.9" />
      </linearGradient>
    </defs>

    {/* Sombra base */}
    <ellipse cx="32" cy="56" rx="22" ry="5" fill="url(#store-shadow)" />

    {/* Pared / Estructura del local */}
    <rect x="14" y="24" width="36" height="28" rx="4" fill="url(#store-wall)" stroke="#94a3b8" strokeWidth="1" />

    {/* Ventana / Escaparate con vidrio brillante */}
    <rect x="18" y="32" width="16" height="16" rx="3" fill="url(#store-glass)" />
    <path d="M19 44 L32 34" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />

    {/* Puerta 3D */}
    <rect x="37" y="32" width="10" height="20" rx="2" fill="#475569" />
    <rect x="38" y="33" width="8" height="18" rx="1.5" fill="#334155" />
    <circle cx="44" cy="42" r="1" fill="#facc15" />

    {/* Tejado / Toldo Rayado Tridimensional */}
    <g>
      {/* Base con sombra bajo el toldo */}
      <path d="M10 24 L54 24 L50 14 L14 14 Z" fill="#1e293b" opacity="0.2" transform="translate(0, 2)" />
      
      {/* Rayas del toldo con volumen */}
      <path d="M12 14 L18 14 L16 26 L9 26 Z" fill="url(#awning-blue)" />
      <path d="M18 14 L25 14 L24 26 L16 26 Z" fill="url(#awning-white)" />
      <path d="M25 14 L32 14 L32 26 L24 26 Z" fill="url(#awning-blue)" />
      <path d="M32 14 L39 14 L40 26 L32 26 Z" fill="url(#awning-white)" />
      <path d="M39 14 L46 14 L48 26 L40 26 Z" fill="url(#awning-blue)" />
      <path d="M46 14 L52 14 L55 26 L48 26 Z" fill="url(#awning-white)" />
      
      {/* Borde festoneado inferior del toldo */}
      <path d="M9 26 Q12.5 29 16 26 Q20 29 24 26 Q28 29 32 26 Q36 29 40 26 Q44 29 48 26 Q51.5 29 55 26" fill="none" stroke="#1d4ed8" strokeWidth="1.5" />
    </g>

    {/* Resalte Especular en la parte superior del techo */}
    <path d="M15 15 L49 15" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />
  </svg>
);

// 🔄 5. Flechas 3D de Transferencia / Reasignación
export const IconShuffle3D = ({ size = 48, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
  >
    <defs>
      <radialGradient id="shuf-shadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#312e81" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#312e81" stopOpacity="0" />
      </radialGradient>

      {/* Flecha Superior Púrpura-Índigo */}
      <linearGradient id="shuf-top" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#a855f7" />
        <stop offset="50%" stopColor="#6366f1" />
        <stop offset="100%" stopColor="#4338ca" />
      </linearGradient>

      {/* Flecha Inferior Cian-Azul */}
      <linearGradient id="shuf-bot" x1="100%" y1="100%" x2="0%" y2="0%">
        <stop offset="0%" stopColor="#06b6d4" />
        <stop offset="50%" stopColor="#3b82f6" />
        <stop offset="100%" stopColor="#1d4ed8" />
      </linearGradient>
    </defs>

    {/* Sombra base */}
    <ellipse cx="32" cy="56" rx="18" ry="4" fill="url(#shuf-shadow)" />

    {/* Flecha Superior Curva Hacia la Derecha (3D) */}
    <g>
      {/* Sombra profunda de la flecha superior */}
      <path
        d="M16 26 C16 18, 30 18, 42 18 L42 12 L54 22 L42 32 L42 26 C32 26, 22 26, 16 32 Z"
        fill="#1e1b4b"
        opacity="0.25"
        transform="translate(1.5, 2)"
      />
      <path
        d="M16 26 C16 18, 30 18, 42 18 L42 12 L54 22 L42 32 L42 26 C32 26, 22 26, 16 32 Z"
        fill="url(#shuf-top)"
        stroke="#c084fc"
        strokeWidth="1"
      />
      <path
        d="M18 20 C24 18, 36 18, 42 18 L42 14 L51 22"
        stroke="#ffffff"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.8"
      />
    </g>

    {/* Flecha Inferior Curva Hacia la Izquierda (3D) */}
    <g>
      <path
        d="M48 38 C48 46, 34 46, 22 46 L22 52 L10 42 L22 32 L22 38 C32 38, 42 38, 48 32 Z"
        fill="#0f172a"
        opacity="0.25"
        transform="translate(1.5, 2)"
      />
      <path
        d="M48 38 C48 46, 34 46, 22 46 L22 52 L10 42 L22 32 L22 38 C32 38, 42 38, 48 32 Z"
        fill="url(#shuf-bot)"
        stroke="#67e8f9"
        strokeWidth="1"
      />
      <path
        d="M46 44 C40 46, 28 46, 22 46 L22 50 L13 42"
        stroke="#ffffff"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.8"
      />
    </g>
  </svg>
);

// 👥 6. Equipo / Usuarios 3D (SuperAdmin / Gestión)
export const IconUsers3D = ({ size = 48, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
  >
    <defs>
      <radialGradient id="users-shadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#0f172a" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
      </radialGradient>

      {/* Avatar Principal Índigo */}
      <linearGradient id="user-front" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#6366f1" />
        <stop offset="100%" stopColor="#4338ca" />
      </linearGradient>

      {/* Avatar Secundario Azul Claro */}
      <linearGradient id="user-back" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#0284c7" />
      </linearGradient>
    </defs>

    <ellipse cx="32" cy="56" rx="20" ry="4" fill="url(#users-shadow)" />

    {/* Avatar Izquierdo Secundario */}
    <circle cx="22" cy="22" r="8" fill="url(#user-back)" />
    <path d="M12 46 C12 37, 18 34, 25 34 C30 34, 33 36, 34 38 C28 38, 22 42, 22 47 Z" fill="url(#user-back)" />

    {/* Avatar Derecho Secundario */}
    <circle cx="42" cy="22" r="8" fill="url(#user-back)" />
    <path d="M52 46 C52 37, 46 34, 39 34 C34 34, 31 36, 30 38 C36 38, 42 42, 42 47 Z" fill="url(#user-back)" />

    {/* Avatar Frontal Central 3D */}
    <circle cx="32" cy="20" r="10" fill="url(#user-front)" stroke="#818cf8" strokeWidth="1.5" />
    <ellipse cx="29" cy="15" rx="4" ry="2" fill="#ffffff" opacity="0.6" transform="rotate(-20 29 15)" />
    
    <path
      d="M18 48 C18 38, 24 35, 32 35 C40 35, 46 38, 46 48 Z"
      fill="url(#user-front)"
      stroke="#818cf8"
      strokeWidth="1.5"
    />
  </svg>
);

// 💰 7. Monedas / Ingresos 3D (MRR & Facturación)
export const IconRevenue3D = ({ size = 48, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block shrink-0 ${className}`}
  >
    <defs>
      <radialGradient id="coin-shadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#78350f" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#78350f" stopOpacity="0" />
      </radialGradient>

      {/* Oro 3D */}
      <linearGradient id="gold-face" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="40%" stopColor="#facc15" />
        <stop offset="100%" stopColor="#eab308" />
      </linearGradient>

      <linearGradient id="gold-edge" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#ca8a04" />
        <stop offset="100%" stopColor="#854d0e" />
      </linearGradient>
    </defs>

    <ellipse cx="32" cy="56" rx="20" ry="4" fill="url(#coin-shadow)" />

    {/* Moneda 1 (Base) */}
    <g transform="translate(0, 14)">
      <path d="M16 26 C16 22, 48 22, 48 26 L48 32 C48 36, 16 36, 16 32 Z" fill="url(#gold-edge)" />
      <ellipse cx="32" cy="26" rx="16" ry="6" fill="url(#gold-face)" stroke="#fef9c3" strokeWidth="1" />
    </g>

    {/* Moneda 2 (Intermedia) */}
    <g transform="translate(0, 7)">
      <path d="M16 26 C16 22, 48 22, 48 26 L48 32 C48 36, 16 36, 16 32 Z" fill="url(#gold-edge)" />
      <ellipse cx="32" cy="26" rx="16" ry="6" fill="url(#gold-face)" stroke="#fef9c3" strokeWidth="1" />
    </g>

    {/* Moneda 3 (Superior con símbolo $) */}
    <g>
      <path d="M16 26 C16 22, 48 22, 48 26 L48 32 C48 36, 16 36, 16 32 Z" fill="url(#gold-edge)" />
      <ellipse cx="32" cy="26" rx="16" ry="6" fill="url(#gold-face)" stroke="#fef9c3" strokeWidth="1.2" />
      <ellipse cx="26" cy="24" rx="6" ry="2" fill="#ffffff" opacity="0.75" transform="rotate(-15 26 24)" />
      
      {/* Símbolo $ en perspectiva */}
      <text
        x="32"
        y="29"
        textAnchor="middle"
        fill="#854d0e"
        fontSize="11"
        fontWeight="900"
        fontFamily="sans-serif"
        opacity="0.8"
      >
        $
      </text>
    </g>
  </svg>
);
