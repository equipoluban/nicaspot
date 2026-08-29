# NicaSpot

Plataforma SaaS multi‑tenant para crear, publicar y administrar **catálogos y tiendas en línea**.
Cada negocio (tenant) gestiona sus productos, categorías, pedidos, dominios y la apariencia
de su catálogo desde un editor visual tipo *page builder*, y lo publica en un subdominio o
dominio propio.

---

## 1. Descripción general

NicaSpot permite a un usuario:

- Registrarse (correo o Google) y administrar su suscripción.
- Crear catálogos y editarlos con un **constructor visual drag & drop** (CraftJS).
- Cargar productos con imágenes, categorías, precios, ofertas y galería.
- Recibir **pedidos** desde el catálogo publicado y gestionarlos.
- Conectar un **dominio propio** o usar un subdominio de la plataforma.
- Personalizar **temas y paletas de color**.

Además incluye un panel de **SuperAdmin** para revisar y aprobar catálogos, ver logs de
errores, administrar negocios (tenants), planes de pago y el blog corporativo.

### Roles del sistema

| Rol | Clave interna | Descripción |
|-----|---------------|-------------|
| **Admin** | `admin` | Control total: usuarios, catálogos, pedidos, configuración y panel SuperAdmin. |
| **Usuario** | `user` | Dueño de negocio. Gestiona únicamente sus propios catálogos, productos y pedidos. |
| **Auditor** | `auditor` | Acceso **solo lectura** a paneles administrativos y logs para revisión/cumplimiento. No puede modificar datos. |

La matriz de permisos completa está en [`docs/ROLES.md`](docs/ROLES.md).

---

## 2. Tecnologías utilizadas

### Frontend
- **React 18** + **Vite 5**
- **React Router 6**, **@tanstack/react-query**
- **Tailwind CSS 3** + **MUI 6**
- **CraftJS** (editor visual), **react-dnd**, **framer-motion**
- **Firebase** (Auth con Google + Storage de imágenes)
- **axios**, **react-hook-form**, **zod**, **sweetalert2**

### Backend (`backend_node/`)
- **Node.js** + **Express**
- **MySQL 8** (`mysql2`) — arquitectura multi‑tenant (BD monolito + BD de registro + BD plantilla)
- **Redis** — caché, sesiones, rate limiting y colas de correo
- **JWT** en cookie `httpOnly` para autenticación
- **bcrypt**, **nodemailer**, **jspdf** (facturas PDF)
- Integración **PayPal** para suscripciones

### Infraestructura
- **Docker** / **docker-compose** (MySQL x3, Redis, backend, frontend)
- **Firebase Hosting** / **Cloudflare Worker** para SEO
- Existe también un backend PHP heredado en `backend/` (no activo; el backend vigente es `backend_node/`).

---

## 3. Arquitectura

```
Navegador
   │
   ▼
Frontend React (Vite dev server :5173  →  build estático en prod)
   │   fetch /api/*  (cookie JWT httpOnly)
   ▼
Backend Express (:5000)
   ├─ MySQL  nicaspot_db        (datos de la aplicación)
   ├─ MySQL  registry_db        (registro de tenants / dominios)
   ├─ MySQL  tenant_template_db (esquema base para nuevos tenants)
   └─ Redis                     (caché, sesiones, colas, rate limit)
```

El modelo de datos (diagrama ER en 2FN) está documentado en
[`docs/DATABASE.md`](docs/DATABASE.md).

---

## 4. Requisitos previos

| Herramienta | Versión recomendada |
|-------------|---------------------|
| Node.js     | 18 LTS o superior   |
| npm         | 9 o superior        |
| MySQL       | 8.0                 |
| Redis       | 6 o superior        |
| Docker      | (opcional) 24+      |

---

## 5. Instalación básica

```bash
git clone https://github.com/equipoluban/nicaspot.git
cd nicaspot

# 1. Dependencias del frontend
npm install

# 2. Dependencias del backend
cd backend_node && npm install && cd ..
```

### Variables de entorno

**Frontend** — crear `.env` en la raíz (ver [`.env.example`](.env.example)):

```env
VITE_API_URL=/api
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

**Backend** — crear `backend_node/.env` a partir de
[`backend_node/.env.example`](backend_node/.env.example) y ajustar `DB_*`, `JWT_SECRET`
y `REDIS_*`.

### Base de datos

```bash
mysql -u root -p < backend/database.sql
mysql -u root -p nicaspot_db < backend/schema_updates.sql
```

El segundo script deja creado el rol **Auditor** y un usuario de ejemplo
(`auditor@nicaspot.com`).

---

## 6. Ejecución del sistema

### Opción A — Local (frontend + backend a la vez)

```bash
npm run dev:all
```

- Frontend: <http://localhost:5173>
- Backend API: <http://localhost:5000/api>

O por separado:

```bash
npm run start:backend   # Express en :5000
npm run start:frontend  # Vite en :5173
```

### Opción B — Docker

```bash
docker-compose up --build
```

- Frontend: <http://localhost>
- Backend API: <http://localhost:5000>

### Build de producción

```bash
npm run build      # genera dist/
npm run preview    # sirve el build localmente
```

La guía paso a paso detallada (con solución de problemas) está en
[`docs/INSTALL.md`](docs/INSTALL.md).

---

## 7. Estructura del proyecto

```
.
├── src/                  Frontend React
│   ├── pages/            Vistas (catálogos, productos, pedidos, superadmin, …)
│   ├── components/       UI y editor visual (components/editor/craft)
│   ├── context/          AuthContext, CartContext, ThemeContext, …
│   ├── security/         PrivateRoute, PublicRoute, RoleRoute
│   ├── config/           roles.js (matriz de permisos del frontend)
│   └── services/         api.js, firebase.js
├── backend_node/         API Express
│   ├── routes/           Definición de endpoints
│   ├── controllers/      Lógica de negocio
│   ├── models/           Acceso a datos (BaseTenantModel, UserModel, …)
│   ├── middleware/        auth.middleware.js (verifyToken, verifyRole, …)
│   └── config/           db.js, redis.js, roles.js
├── backend/              Esquema SQL + backend PHP heredado
├── functions/            Firebase Functions (sitemap, triggers)
├── docs/                 README técnico ampliado, ER, roles, instalación
└── docker-compose.yml
```

---

## 8. Scripts npm

| Script | Acción |
|--------|--------|
| `npm run dev` / `start:frontend` | Vite dev server |
| `npm run start:backend` | `node backend_node/server.js` |
| `npm run dev:all` | Frontend + backend en paralelo |
| `npm run build` | Build de producción del frontend |
| `npm run preview` | Sirve el build de `dist/` |
| `npm run lint` | ESLint sobre todo el proyecto |

---

## 9. Documentación adicional

- [`docs/DATABASE.md`](docs/DATABASE.md) — Modelo ER (2FN) y diccionario de tablas.
- [`docs/ROLES.md`](docs/ROLES.md) — Roles, permisos y cómo se aplican en backend y frontend.
- [`docs/INSTALL.md`](docs/INSTALL.md) — Instalación y ejecución local paso a paso + video de navegación.
- [`CHANGELOG.md`](CHANGELOG.md) — Historial de cambios.
