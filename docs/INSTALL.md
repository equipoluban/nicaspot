# Instalación y ejecución local — NicaSpot

Guía paso a paso para levantar el sistema en una máquina de desarrollo.

---

## 1. Requisitos

| Herramienta | Versión | Comprobar |
|-------------|---------|-----------|
| Node.js | 18 LTS+ | `node -v` |
| npm | 9+ | `npm -v` |
| MySQL | 8.0 | `mysql --version` |
| Redis | 6+ | `redis-cli ping` → `PONG` |
| Git | — | `git --version` |

> Alternativa sin instalar MySQL/Redis a mano: usar **Docker** (sección 6).

---

## 2. Clonar e instalar dependencias

```bash
git clone https://github.com/equipoluban/nicaspot.git
cd nicaspot

npm install                       # frontend
cd backend_node && npm install    # backend
cd ..
```

---

## 3. Variables de entorno

### Frontend — `.env` en la raíz

```bash
cp .env.example .env
```

Completar las claves `VITE_FIREBASE_*` con las de tu proyecto Firebase
(Console → Configuración del proyecto → Tus apps → SDK).
`VITE_API_URL=/api` funciona tal cual gracias al proxy de Vite.

### Backend — `backend_node/.env`

```bash
cp backend_node/.env.example backend_node/.env
```

Ajustar como mínimo:

```env
PORT=5000
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=nicaspot_db

JWT_SECRET=<cadena-larga-aleatoria>

REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```

Generar un `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

---

## 4. Crear la base de datos

```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS nicaspot_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p nicaspot_db < backend/database.sql
mysql -u root -p nicaspot_db < backend/schema_updates.sql
```

Esto crea las tablas y dos usuarios de ejemplo:

| Rol | Email | Contraseña |
|-----|-------|-----------|
| Admin | `admin@nicaspot.com` | `admin123` |
| Auditor | `auditor@nicaspot.com` | `admin123` |

> Si `admin123` no funciona (el hash del script es de ejemplo), reasigna la contraseña:
> ```sql
> -- genera un hash con: node -e "console.log(require('bcrypt').hashSync('admin123',10))" dentro de backend_node
> UPDATE users SET password_hash='<hash>' WHERE email IN ('admin@nicaspot.com','auditor@nicaspot.com');
> ```

---

## 5. Arrancar Redis y el sistema

```bash
redis-server            # en otra terminal, si no corre como servicio

npm run dev:all         # frontend + backend a la vez
```

| Servicio | URL |
|----------|-----|
| Frontend | <http://localhost:5173> |
| API      | <http://localhost:5000/api> |

Arranque por separado:

```bash
npm run start:backend    # Express :5000
npm run start:frontend   # Vite :5173
```

---

## 6. Alternativa con Docker

Levanta MySQL (x3), Redis, backend y frontend:

```bash
docker-compose up --build
```

| Servicio | URL |
|----------|-----|
| Frontend | <http://localhost> |
| API      | <http://localhost:5000> |

Detener y limpiar:

```bash
docker-compose down          # conserva los volúmenes
docker-compose down -v       # borra también los datos
```

---

## 7. Build de producción

```bash
npm run build      # genera dist/
npm run preview    # sirve dist/ en local para verificar
```

---

## 8. Solución de problemas

| Síntoma | Causa probable | Solución |
|---------|----------------|----------|
| `ECONNREFUSED 127.0.0.1:3306` | MySQL apagado o credenciales `DB_*` erróneas | Arrancar MySQL / revisar `backend_node/.env` |
| `ECONNREFUSED 127.0.0.1:6379` | Redis no está corriendo | `redis-server` o `docker-compose up redis` |
| Login siempre "Token inválido" | `JWT_SECRET` distinto entre reinicios | Fijar un `JWT_SECRET` estable en `.env` |
| Frontend carga pero `/api/*` da 404 | Backend no levantado | `npm run start:backend` |
| CORS bloquea las peticiones | Origen no permitido | Usar el proxy de Vite (`VITE_API_URL=/api`) |
| Imágenes no suben | `VITE_FIREBASE_*` sin configurar | Completar `.env` con el proyecto Firebase |

---

## 9. Video de navegación

Recorrido de la solución en funcionamiento (login, editor de catálogo, productos,
pedidos y panel de Auditor en modo solo lectura):

- **URL del video:** _(pendiente — añadir enlace de YouTube / Drive)_
