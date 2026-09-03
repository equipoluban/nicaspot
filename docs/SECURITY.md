# Seguridad y buenas prácticas — NicaSpot

Estado real de los controles de seguridad del backend (`backend_node/`) y del frontend,
verificado sobre el código. Lo **implementado** y lo **pendiente** se marcan explícitamente.

---

## 1. Validación de entradas

| Dónde | Cómo |
|-------|------|
| Controladores (`auth`, `catalogs`, `products`, …) | Comprobación de campos obligatorios, `trim()`, normalización de email a minúsculas, `RegExp` de formato de email, validación de longitud/rango antes de tocar la BD. |
| Consultas a MySQL | **Siempre `pool.execute(sql, params)` con marcadores `?`** → sin concatenación de strings, sin inyección SQL. |
| Subida de archivos | Router `/api/media` con límite de tamaño y limiter dedicado; `express.json({ limit: '5mb' })`. |
| Frontend | `react-hook-form` en los formularios; `zod` disponible para esquemas. |

**Pendiente:** unificar la validación del backend con una librería de esquemas (`zod`/`joi`)
por endpoint, en lugar de comprobaciones manuales repetidas.

---

## 2. Manejo de errores

- **Formato uniforme:** todas las respuestas son `{ success, message, data }`; los errores
  llevan `success:false` y un `message` en español.
- **Mensajes genéricos en autenticación:** login responde lo mismo ante usuario inexistente
  y contraseña incorrecta (evita *user enumeration*); además hace un `bcrypt.compare` contra
  un hash dummy para no filtrar por *timing*.
- **Middleware de error global** en `server.js`: captura excepciones no controladas, evita
  filtrar *stack traces* al cliente y responde `500` con mensaje neutro.
- **Registro:** los errores se guardan en la tabla `error_logs` (visibles en el panel
  SuperAdmin → "Errores del sistema"); `POST /api/public/log-error` recoge errores del
  cliente.

---

## 3. Protección de rutas — roles y permisos

Middleware en [`../backend_node/middleware/auth.middleware.js`](../backend_node/middleware/auth.middleware.js):

| Middleware | Efecto |
|------------|--------|
| `verifyToken` | Exige JWT válido (cookie `httpOnly` o `Authorization: Bearer`); comprueba la *blacklist* en Redis; llena `req.user`. |
| `verifyAdmin` | Exige `role === 'admin'`. |
| `verifyRole([...])` | Exige que el rol esté en la lista (`['admin','superadmin','auditor']`, …). |
| `verifyAdminOrAuditorReadOnly` | Admin/superadmin: acceso total. **Auditor: solo `GET`/`HEAD`.** Resto: `403`. |
| `tenant.middleware` | Resuelve el tenant por host y aísla los datos (`req.tenant.pool`). |

- Cada router monta su rate limiter (`authLimiter`, `publicLimiter`, `uploadLimiter`,
  `apiLimiter`) — ver [`../backend_node/middleware/rateLimiter.js`](../backend_node/middleware/rateLimiter.js).
- Escrituras administrativas (`POST/PUT/DELETE` en `/api/users`, `/api/superadmin`) exigen
  `admin`; el **Auditor** solo puede leer (`verifySuperAdmin` lo restringe a `GET`).
- Frontend: `PrivateRoute`, `PublicRoute` y `RoleRoute` (`src/security/`) más los helpers
  `can()` / `hasRole()` de `AuthContext` para ocultar acciones no permitidas.

Matriz completa: [`ROLES.md`](ROLES.md).

---

## 4. Autenticación y manejo de sesión

| Aspecto | Implementación |
|---------|----------------|
| Contraseñas | `bcrypt` (coste 10). Nunca se devuelven al cliente. |
| Token | **JWT firmado** con `JWT_SECRET`, `expiresIn: 30d`. |
| Transporte | Cookie **`httpOnly`**, `sameSite: 'strict'`, `secure` en producción (`NODE_ENV==='production'`). No se guarda el token en `localStorage`. |
| Revocación | Al hacer *logout* el token entra en una **blacklist en Redis**; `verifyToken` la consulta en cada petición → la sesión caduca de inmediato aunque el JWT siga vigente. |
| Expiración de sesión | El JWT expira a los 30 días; un token expirado o revocado devuelve `401` y el frontend redirige a `/login`. |
| Multi‑pestaña | El frontend escucha `storage` (`nicaspot_logout`) y cierra la sesión en todas las pestañas. |
| Cuenta suspendida | `status = 'suspended'` bloquea el login (`403`). |
| SSO / Google | `POST /api/auth/google` (Firebase) y `POST /api/auth/sso-login` (token de corta vida). |

**Autenticación de 2 factores (2FA/TOTP): _no implementada_.** Recomendación de diseño:
- Añadir `users.totp_secret` y `users.totp_enabled`.
- Alta con `otplib` + QR (`qrcode`), verificación de 6 dígitos tras la contraseña en
  `/api/auth/login`, y códigos de recuperación de un solo uso.
- Exigir 2FA para los roles `admin` / `superadmin`.

---

## 5. Otras medidas

| Medida | Estado |
|--------|--------|
| Rate limiting distribuido (Redis) con *fallback* en memoria | ✅ |
| CORS configurado (`cors()` con origen y credenciales) | ✅ |
| Cookies firmadas / `cookie-parser` | ✅ |
| Compresión gzip, límites de body (5 MB) | ✅ |
| TLS + WAF + mitigación DDoS | ✅ vía **Cloudflare** |
| Secretos fuera del repo (`.env`, `.agents/mcp.json` en `.gitignore`) | ✅ |
| `.gitattributes` para no corromper binarios | ✅ |
| Cabeceras de seguridad (`helmet`: CSP, HSTS, `X-Frame-Options`, …) | ⚠️ **pendiente** — añadir `helmet` en `server.js` |
| Validación por esquema (`zod`/`joi`) en el backend | ⚠️ pendiente |
| 2FA (TOTP) | ⚠️ pendiente (ver §4) |
| Auditoría de dependencias (`npm audit` en CI) | ⚠️ recomendado |

---

## 6. Checklist de despliegue seguro

- [ ] `JWT_SECRET` largo y aleatorio, distinto por entorno.
- [ ] `NODE_ENV=production` (activa `secure` en cookies).
- [ ] MySQL y Redis **no** expuestos a Internet (solo red interna / IP allowlist).
- [ ] Cloudflare en modo *proxied*, SSL *Full (strict)*.
- [ ] Backups automáticos de `nicaspot_db` y `registry_db`.
- [ ] Revisar `error_logs` periódicamente.
- [ ] Rotar credenciales de Firebase/SMTP/PayPal si estuvieron en un commit.
