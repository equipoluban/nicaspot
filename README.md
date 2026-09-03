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
- **Docker** — desarrollo con `docker-compose.yml` (MySQL x3 + Redis + backend + frontend);
  producción con **2 contenedores** (`nicaspot_frontend` nginx + `nicaspot_backend` Node)
  en un **VPS**, detrás de **Cloudflare** (CDN + TLS). Ver [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).
- **Firebase Storage** para imágenes · **Cloudflare Worker** para SEO.
- Existe un backend PHP heredado en `backend/` (inactivo; el backend vigente es `backend_node/`).

---

## 3. Arquitectura

```
                         Cloudflare (CDN + TLS)
                                  │
Navegador ──────────────────────► │
   │  fetch /api/*                ▼
   │  (cookie JWT httpOnly)   VPS  ┌───────────────────────────────┐
   ▼                              │  contenedor  nicaspot_frontend │  nginx sirve dist/ (SPA)
Frontend React                    │  contenedor  nicaspot_backend  │  Node + Express (:5000)
(Vite :5173 en dev  →             └──────────────┬────────────────┘
 build estático en prod)                         │
                                                 ▼
                    ┌─────────────┬───────────────┬──────────────────┐
                    │ MySQL       │ MySQL         │ MySQL            │  Redis
                    │ nicaspot_db │ registry_db   │ tenant_template_ │  (caché, sesiones,
                    │ (app)       │ (tenants/dom.)│ db (plantilla)   │   colas, rate limit)
                    └─────────────┴───────────────┴──────────────────┘
```

- **Capas del backend** (`backend_node/`): `routes/` (define endpoints y rate limiter) →
  `middleware/` (`verifyToken`, `verifyRole`, `tenant.middleware`) → `controllers/`
  (validación + lógica) → `models/` (acceso a datos; `BaseTenantModel` resuelve el *pool*
  del tenant) → `services/` (Redis, colas de correo, PDF, tenant-manager).
- **Multi‑tenant:** `registry_db` mapea dominios/subdominios → tenant; cada tenant usa su
  propio esquema, clonado de `tenant_template_db`. `tenant.middleware` inyecta `req.tenant`.
- **Sesión:** JWT firmado (`JWT_SECRET`) en cookie `httpOnly` + *blacklist* de tokens en
  Redis para revocación inmediata en logout.

Modelo de datos (ER hasta **3FN**), diccionario de tablas y diagramas UML:
[`docs/DATABASE.md`](docs/DATABASE.md) · [`docs/uml/`](docs/uml/).
Referencia de la API REST con ejemplos `curl`: [`docs/API.md`](docs/API.md).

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

**Frontend** — `.env` en la raíz (plantilla: [`.env.example`](.env.example)):

| Variable | Descripción |
|----------|-------------|
| `VITE_API_URL` | Base de la API. En dev `/api` (proxy de Vite → `:5000`). |
| `VITE_FIREBASE_API_KEY` | Clave web del proyecto Firebase (Auth Google + Storage). |
| `VITE_FIREBASE_AUTH_DOMAIN` | Dominio de autenticación de Firebase. |
| `VITE_FIREBASE_PROJECT_ID` | ID del proyecto Firebase. |
| `VITE_FIREBASE_STORAGE_BUCKET` | Bucket de Storage para imágenes. |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Sender ID de Firebase. |
| `VITE_FIREBASE_APP_ID` | App ID de Firebase. |

**Backend** — `backend_node/.env` (plantilla: [`backend_node/.env.example`](backend_node/.env.example)):

| Variable | Descripción |
|----------|-------------|
| `PORT` | Puerto del servidor Express (por defecto `5000`). |
| `NODE_ENV` | `development` / `production` (activa `secure` en cookies, etc.). |
| `APP_URL` | URL pública del frontend (enlaces en correos, CORS). |
| `DB_HOST` `DB_PORT` `DB_USER` `DB_PASSWORD` `DB_NAME` | Conexión a la BD de aplicación (`nicaspot_db`). |
| `REGISTRY_DB_*` `TEMPLATE_DB_*` | (multi‑tenant) BD de registro y BD plantilla. |
| `JWT_SECRET` | Cadena aleatoria larga para firmar el JWT. **Obligatoria.** |
| `REDIS_URL` **o** `REDIS_HOST`/`REDIS_PORT`/`REDIS_PASSWORD`/`REDIS_DB` | Redis (caché, sesiones, rate limit, colas). Si no hay Redis, cae a modo memoria. |
| `SMTP_HOST` `SMTP_PORT` `SMTP_SECURE` `SMTP_USER` `SMTP_PASS` `SMTP_FROM` | Correo transaccional (Nodemailer). |
| `FIREBASE_API_KEY` … `FIREBASE_APP_ID` | Credenciales de Firebase Storage (subida de imágenes). |
| `SERVER_IP` `SERVER_CNAME` | (opcional) datos que se muestran al usuario para configurar su dominio propio. |

> Genera un `JWT_SECRET`: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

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

## 7. Estructura modular del proyecto

```
.
├── src/                       Frontend React (SPA)
│   ├── pages/                 Vistas por ruta (catálogos, productos, pedidos, superadmin/…)
│   ├── components/            UI reutilizable
│   │   └── editor/craft/      Bloques del editor visual (CraftJS): Text, Image, ProductGrid, …
│   ├── context/               Estado global: AuthContext, CartContext, ThemeContext, TenantContext
│   ├── routes/AppRouter.jsx   Definición de rutas y layouts
│   ├── security/              Guardas de ruta: PrivateRoute, PublicRoute, RoleRoute
│   ├── config/roles.js        Matriz de permisos del frontend (espejo del backend)
│   └── services/              api.js (fetch + caché), firebase.js
│
├── backend_node/              API REST (Express) — capas:
│   ├── server.js              Bootstrap: middlewares, montaje de routers, rate limiters, SPA fallback
│   ├── routes/                1 archivo por recurso; define endpoints + middleware de la ruta
│   ├── middleware/            auth.middleware (verifyToken/verifyRole/verifyAdminOrAuditorReadOnly),
│   │                          tenant.middleware, rateLimiter, cacheMiddleware, subscriptionLimits
│   ├── controllers/           Validación de entrada + lógica de negocio + forma de respuesta
│   ├── models/                Acceso a datos. BaseTenantModel (abstracta) → UserModel, CatalogModel, …
│   ├── services/              redis, queue.service (correos), pdf.service, tenant-manager, session.service
│   ├── config/                db.js, redis.js, roles.js, cache.js, tenant-registry.js
│   └── scripts/               init_registry.sql (esquema de la BD de registro)
│
├── backend/                   database.sql + schema_updates.sql (esquema MySQL) · backend PHP heredado (inactivo)
├── functions/                 Firebase Functions (sitemap, triggers de catálogo)
├── docs/                      Documentación (ver §9)
├── docker-compose.yml         Stack de desarrollo (MySQL x3 + Redis + backend + frontend)
├── Dockerfile                 Imagen del frontend (build Vite + nginx)
└── backend_node/Dockerfile    Imagen del backend (Node)
```

**Flujo de una petición autenticada:**
`ruta` → `rate limiter` → `verifyToken` (JWT + blacklist Redis) → `verifyRole` (si aplica)
→ `tenant.middleware` (resuelve `req.tenant`) → `controller` (valida body) → `model`
(`req.tenant.pool`) → respuesta `{ success, message, data }`.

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

## 9. Ejemplos de endpoints (resumen)

Referencia completa con más ejemplos: [`docs/API.md`](docs/API.md).

```bash
# 1. Login (guarda la cookie de sesión)
curl -s -c cookies.txt -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@nicaspot.com","password":"admin123"}'

# 2. Perfil del usuario autenticado
curl -s -b cookies.txt http://localhost:5000/api/auth/me

# 3. Catálogos del usuario
curl -s -b cookies.txt http://localhost:5000/api/catalogs/list

# 4. Productos públicos de un catálogo publicado (sin auth)
curl -s "http://localhost:5000/api/public/products?catalog_id=1"

# 5. Crear un producto
curl -s -b cookies.txt -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -d '{"catalog_id":1,"category_id":2,"name":"Taza sublimada","price":8.5}'
```

Respuesta estándar: `{ "success": true|false, "message": "...", "data": ... }`.

---

## 10. Documentación adicional

- [`docs/API.md`](docs/API.md) — Referencia de la API REST con ejemplos `curl`.
- [`docs/DATABASE.md`](docs/DATABASE.md) — Modelo ER (hasta 3FN) y diccionario de tablas.
- [`docs/uml/`](docs/uml/) — Diagramas UML (casos de uso, actividades, clases) + ER.
- [`docs/ROLES.md`](docs/ROLES.md) — Roles, permisos y cómo se aplican en backend y frontend.
- [`docs/SECURITY.md`](docs/SECURITY.md) — Validación, manejo de errores, protección de rutas, sesión.
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — Despliegue en VPS con Docker (2 contenedores) + evidencia.
- [`docs/INSTALL.md`](docs/INSTALL.md) — Instalación y ejecución local paso a paso.
- [`CHANGELOG.md`](CHANGELOG.md) — Historial de cambios.
