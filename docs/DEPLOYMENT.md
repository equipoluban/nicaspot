# Despliegue — NicaSpot

NicaSpot está **desplegado en producción** en un **VPS con Docker**, en **dos contenedores**
(frontend + backend), detrás de **Cloudflare**.

![Arquitectura de despliegue](img/deployment-architecture.png)

---

## 1. Topología

| Contenedor | Imagen | Rol | Puerto |
|------------|--------|-----|--------|
| **`nicaspot_frontend`** | `./Dockerfile` (build de Vite → nginx) | Sirve la SPA (`dist/`) y hace `proxy /api/ → nicaspot_backend:5000` | `80` (publicado) |
| **`nicaspot_backend`** | `./backend_node/Dockerfile` (Node) | API REST Express, JWT, rate limiting, colas de correo | `5000` (solo red interna) |

Fuera de esos dos contenedores:

- **Cloudflare** — DNS, TLS, CDN y WAF por delante del VPS.
- **MySQL 8** (`nicaspot_db`, `registry_db`, `tenant_template_db`) y **Redis** — como
  servicio gestionado o contenedores aparte; sus credenciales entran por
  `backend_node/.env`. Si Redis no está disponible, el backend degrada a caché/colas en
  memoria (sin caída del servicio).
- **Firebase Storage**, **SMTP** y **PayPal** — servicios externos.

El manifiesto de producción está en
[`../docker-compose.prod.yml`](../docker-compose.prod.yml) (exactamente 2 servicios de
aplicación). El `docker-compose.yml` de la raíz es el stack **de desarrollo** (añade las 3
MySQL y Redis como contenedores).

---

## 2. Procedimiento de despliegue (VPS)

```bash
# 1. En el VPS: clonar y configurar
git clone https://github.com/equipoluban/nicaspot.git
cd nicaspot
cp backend_node/.env.example backend_node/.env
# editar backend_node/.env  -> DB_*, JWT_SECRET, REDIS_URL, SMTP_*, FIREBASE_*
cp .env.example .env
# editar .env  -> VITE_API_URL=/api y VITE_FIREBASE_*

# 2. Construir y levantar los 2 contenedores
docker compose -f docker-compose.prod.yml up -d --build

# 3. Verificar
docker compose -f docker-compose.prod.yml ps
docker compose -f docker-compose.prod.yml logs -f backend
curl -s http://localhost/api/public/products      # -> {"success":true,...}

# 4. Actualizar una versión
git pull
docker compose -f docker-compose.prod.yml up -d --build
docker image prune -f
```

Cloudflare: registro `A` de `nicaspotni.com` y `*.nicaspotni.com` → IP del VPS, modo
*proxied*; SSL/TLS *Full (strict)*.

---

## 3. Evidencia de que está desplegado

### 3.1 Verificable desde el exterior (comprobado el 2026-09-03)

```text
$ curl -s -D - -o /dev/null https://nicaspotni.com/
HTTP/2 200
server: cloudflare
cf-cache-status: DYNAMIC          # respuesta servida desde el origen (VPS), no de caché
last-modified: Sun, 09 Aug 2026 00:51:20 GMT

$ curl -s https://nicaspotni.com/api/public/products
{"success":true,"message":"","data":[]}      # HTTP 200 — el contenedor backend responde

$ curl -s https://nicaspotni.com/api/public/resolve-domain?hostname=demo.nicaspotni.com
{"success":false,"message":"Catálogo no encontrado."}   # HTTP 404 — consulta real a la BD
```

- El **frontend** responde `200` con HTML de la SPA a través de Cloudflare → contenedor
  `nicaspot_frontend` activo.
- El **backend** responde JSON en `/api/public/*`, incluida una respuesta *"no encontrado"*
  proveniente de una consulta a MySQL → contenedor `nicaspot_backend` activo y con BD.

Captura de la home en producción:

![nicaspotni.com en producción](img/deploy/prod-01-home.png)

Cabeceras y sondeos completos: [`img/deploy/prod-headers.json`](img/deploy/prod-headers.json) ·
[`img/deploy/prod-api-probe.json`](img/deploy/prod-api-probe.json).

### 3.2 Evidencia desde el VPS (adjuntar)

Ejecutar en el servidor y pegar la salida aquí (o adjuntar captura):

```bash
docker compose -f docker-compose.prod.yml ps
docker ps --format "table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}"
docker stats --no-stream
```

> _Salida de `docker ps` del VPS — pendiente de adjuntar por el responsable del servidor._
>
> ```text
> (pegar aquí:  nicaspot_frontend   nicaspot/frontend:latest   Up X   0.0.0.0:80->80/tcp
>               nicaspot_backend    nicaspot/backend:latest    Up X   5000/tcp )
> ```

---

## 4. Operación

| Tema | Detalle |
|------|---------|
| Logs | `docker compose -f docker-compose.prod.yml logs -f <servicio>` |
| Reinicio | `docker compose -f docker-compose.prod.yml restart backend` |
| Salud | healthcheck del contenedor `backend` contra `/api/public/products` |
| Errores de aplicación | tabla `error_logs` + panel SuperAdmin → "Errores del sistema" |
| Backups | `mysqldump` diario de `nicaspot_db` y `registry_db` (cron en el host) |
| Rollback | `git checkout <tag/anterior>` + `up -d --build` |
