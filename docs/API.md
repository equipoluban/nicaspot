# API REST — NicaSpot

- **Base URL (local):** `http://localhost:5000/api`
- **Base URL (prod):** `https://nicaspotni.com/api`
- **Formato:** JSON. Todas las respuestas siguen `{ success: boolean, message: string, data: any }`.
- **Autenticación:** JWT en **cookie `httpOnly`** (`token`), emitida por `/api/auth/login`.
  También se acepta `Authorization: Bearer <token>`.
- **Rate limiting:** `/api/auth` estricto · `/api/public` y `/api/blog` alto · `/api/media`
  dedicado · resto 500 req / 15 min por IP (cabeceras `RateLimit-*`).

Montaje de routers (`backend_node/server.js`): `auth`, `public`, `blog`, `media`, `users`,
`products`, `categories`, `catalogs`, `palettes`, `themes`, `notifications`, `orders`,
`settings`, `paypal`, `superadmin`, `invoices`, `html-templates`, `payment-methods`, `domains`.

---

## Autenticación — `/api/auth`

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| POST | `/login` | — | Login por correo/contraseña. Setea la cookie `token`. |
| POST | `/register` | — | Alta de cuenta (rol `user`). |
| POST | `/google` | — | Login/alta con Google (payload de Firebase). |
| POST | `/sso-login` | — | Canje de un token SSO de corta vida. |
| POST | `/logout` | cookie | Limpia la cookie de sesión. |
| GET | `/me` | cookie | Perfil del usuario autenticado. |

### Ejemplos

```bash
# Login — guarda la cookie en cookies.txt
curl -s -c cookies.txt -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@nicaspot.com","password":"admin123"}'
```

```json
{
  "success": true,
  "message": "Login exitoso.",
  "data": { "user": { "uid": "1", "email": "admin@nicaspot.com",
                       "displayName": "Administrador Principal", "role": "admin" } }
}
```

```bash
# Perfil (usa la cookie guardada)
curl -s -b cookies.txt http://localhost:5000/api/auth/me

# Registro
curl -s -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"María Tienda","email":"maria@ejemplo.com","password":"secreta123"}'
```

Errores comunes: `400` (campos faltantes / email inválido), `401` (credenciales
incorrectas — mensaje genérico para evitar enumeración de usuarios), `403` (cuenta
suspendida), `409` (email ya registrado).

---

## Catálogos — `/api/catalogs`  *(requiere cookie)*

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/list` | Catálogos del usuario autenticado. |
| GET | `/check-subdomain?value=mitienda` | Disponibilidad de subdominio. |
| POST | `/init` | Crea un catálogo (respeta el límite del plan). |
| GET | `/templates` · POST `/save-template` | Plantillas de bloques del usuario. |
| GET | `/by-uuid/:uuid` | Catálogo por UUID (para el editor). |
| GET | `/by-slug/:slug` | Catálogo por slug (**público**). |
| GET | `/:id` · PUT `/:id` · DELETE `/:id` | Leer / actualizar / borrar. |
| POST | `/:id/publish` · `/:id/unpublish` · `/:id/schedule` | Ciclo de publicación. |
| GET | `/:id/versions` · POST `/:id/revert/:version` | Historial de versiones. |
| GET/PUT | `/:id/seo` · POST `/:id/seo/request-indexing` | SEO del catálogo. |

```bash
curl -s -b cookies.txt http://localhost:5000/api/catalogs/list

curl -s -b cookies.txt -X POST http://localhost:5000/api/catalogs/init \
  -H "Content-Type: application/json" \
  -d '{"title":"Tienda de María","subdomain":"maria","phone":"+50588887777"}'
```

---

## Productos — `/api/products`  *(requiere cookie)*

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/?catalog_id=…` | Lista de productos (filtro por catálogo). |
| GET | `/:id` | Detalle. |
| POST | `/` | Crear (respeta el límite del plan). |
| PUT | `/:id` · DELETE `/:id` | Actualizar / borrar. |
| GET | `/:id/stock-history` · `/stock-movements` | Trazabilidad de inventario. |
| POST | `/:id/stock-adjust` | Ajuste de stock (`{ "delta": -3, "reason": "venta" }`). |

```bash
curl -s -b cookies.txt "http://localhost:5000/api/products?catalog_id=1"

curl -s -b cookies.txt -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -d '{"catalog_id":1,"category_id":2,"name":"Taza sublimada","price":8.5,"status":"available"}'
```

---

## Público — `/api/public`  *(sin auth)*

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/products` · `/products/:id` | Productos visibles de un catálogo publicado. |
| GET | `/catalogs/:catalog_id` · `/catalogs/by-slug/:slug` | Catálogo publicado. |
| GET | `/resolve-domain?hostname=mitienda.nicaspotni.com` | Resolución de dominio → slug. |
| GET | `/sitemap.xml` · `/catalogs/:id/sitemap.xml` | Sitemaps SEO. |
| POST | `/log-error` | Registro de errores del cliente. |

```bash
curl -s "http://localhost:5000/api/public/products?catalog_id=1"
curl -s "http://localhost:5000/api/public/catalogs/by-slug/nicaspotsublimaciones"
curl -s "http://localhost:5000/api/public/resolve-domain?hostname=demo.nicaspotni.com"
```

---

## Usuarios — `/api/users`  *(cookie; escritura solo Admin)*

| Método | Ruta | Rol |
|--------|------|-----|
| GET | `/list` | `admin`, `superadmin`, **`auditor`** (solo lectura) |
| GET | `/me` | cualquiera autenticado |
| POST | `/create` · PUT `/:id/subscription` · DELETE `/:id` | `admin` |
| POST | `/change-password` · `/me/schedule-deletion` | el propio usuario |

---

## SuperAdmin — `/api/superadmin`  *(cookie; `admin`/`superadmin`; `auditor` solo GET)*

`GET /tenants`, `POST /tenants`, `POST /tenants/:id/subscription`,
`POST /tenants/:id/toggle-status`, `GET /catalogs-reviews`,
`POST /catalogs-reviews/:id/approve|correction|reject`, `GET /errors`,
`GET|POST /payment-settings`, `GET|POST|PUT|DELETE /blog-categories`, `…/blog-posts`.

El middleware `verifySuperAdmin` concede al rol **`auditor`** acceso de **solo lectura**
(métodos `GET`/`HEAD`); cualquier escritura devuelve `403`.

```bash
curl -s -b cookies.txt http://localhost:5000/api/superadmin/tenants
```

---

## Otros routers

| Prefijo | Uso |
|---------|-----|
| `/api/categories` | CRUD de categorías por catálogo. |
| `/api/orders` | Pedidos del usuario y cambios de estado. |
| `/api/palettes` · `/api/themes` | Paletas y temas visuales. |
| `/api/domains` | Verificación DNS, conexión y compra de dominios. |
| `/api/media` | Subida y biblioteca de imágenes (limiter dedicado). |
| `/api/notifications` | Notificaciones in‑app. |
| `/api/settings` | Configuración de la tienda del usuario. |
| `/api/invoices` | Facturas del usuario (PDF con jsPDF). |
| `/api/paypal` · `/api/payment-methods` | Suscripciones y métodos de pago. |
| `/api/html-templates` | Plantillas HTML del editor. |
| `/api/blog` | Blog corporativo (público). |

---

## Convenciones de error

| Código | Significado |
|--------|-------------|
| 400 | Validación de entrada (campos faltantes, formato inválido). |
| 401 | No autenticado / token inválido, expirado o revocado. |
| 403 | Autenticado pero sin permiso (rol insuficiente, cuenta suspendida, Auditor intentando escribir). |
| 404 | Recurso no encontrado. |
| 409 | Conflicto (p. ej. email o slug ya existe). |
| 429 | Rate limit excedido. |
| 500 | Error interno (registrado en `error_logs`). |
