# Roles y Permisos — NicaSpot

El sistema define **3 roles**. La fuente de verdad está en:

- Backend: [`../backend_node/config/roles.js`](../backend_node/config/roles.js)
- Frontend: [`../src/config/roles.js`](../src/config/roles.js)
- Base de datos: columna `users.role` (`ENUM`) en [`../backend/database.sql`](../backend/database.sql)

| Rol | Clave (`users.role`) | Para quién | Alcance |
|-----|----------------------|------------|---------|
| **Admin** | `admin` | Equipo de la plataforma | Control total: usuarios, negocios, catálogos, pedidos, configuración de pagos y panel SuperAdmin. |
| **Usuario** | `user` | Dueño de un negocio | Gestiona **solo sus propios** catálogos, productos, categorías, medios y pedidos. |
| **Auditor** | `auditor` | Revisión / cumplimiento | **Solo lectura** de paneles administrativos y logs. No crea, edita ni elimina nada. |

> Compatibilidad: `superadmin` se trata igual que `admin`; `customer` (cliente final que
> compra en un catálogo) se trata igual que `user`.

---

## Matriz de permisos

| Acción | Admin | Usuario | Auditor |
|--------|:-----:|:-------:|:-------:|
| Iniciar sesión / gestionar su perfil | ✅ | ✅ | ✅ |
| Crear / editar / borrar **sus** catálogos y productos | ✅ | ✅ | ❌ |
| Ver **sus** pedidos | ✅ | ✅ | ❌ |
| Listar todos los usuarios (`GET /api/users/list`) | ✅ | ❌ | ✅ (lectura) |
| Crear / editar / borrar usuarios | ✅ | ❌ | ❌ |
| Panel SuperAdmin — **ver** negocios, catálogos en revisión, logs de error | ✅ | ❌ | ✅ (lectura) |
| Panel SuperAdmin — aprobar/rechazar catálogos, cambiar planes, editar blog | ✅ | ❌ | ❌ |
| Configuración de métodos de pago (ver / editar) | ✅ | ❌ | ❌ |

Regla general del Auditor: **se permiten métodos `GET`/`HEAD`; cualquier `POST`, `PUT`,
`PATCH` o `DELETE` en zona administrativa devuelve `403`.**

---

## Cómo se aplica

### Backend (Express)

`backend_node/middleware/auth.middleware.js`:

| Middleware | Uso |
|------------|-----|
| `verifyToken` | Valida el JWT (cookie `httpOnly`) y llena `req.user`. |
| `verifyAdmin` | Exige `role === 'admin'`. |
| `verifyRole(['admin','auditor'])` | Exige que el rol esté en la lista. |
| `verifyAdminOrAuditorReadOnly` | Admin: total. Auditor: solo `GET`/`HEAD`. Resto: `403`. |

Ejemplos ya cableados:

```js
// backend_node/routes/users.routes.js
router.get('/list', verifyRole(['admin', 'superadmin', 'auditor']), usersController.list);
router.post('/create', verifyAdmin, usersController.create);   // Auditor NO
```

```js
// backend_node/routes/superadmin.routes.js  (verifySuperAdmin)
// admin / superadmin -> acceso total
// auditor            -> solo GET/HEAD
// otro               -> 403
```

### Frontend (React)

- `src/security/RoleRoute.jsx` — guarda de ruta por rol:

  ```jsx
  <Route path="/users"
         element={<RoleRoute allow={['admin','superadmin','auditor']}><UserManagement /></RoleRoute>} />
  <Route path="/superadmin"
         element={<RoleRoute allow={['admin','superadmin','auditor']}><SuperAdminLayout /></RoleRoute>} />
  ```

- `useAuth()` expone helpers para ocultar botones de escritura al Auditor:

  ```jsx
  const { hasRole, can, isAdmin, isAuditor } = useAuth();

  {can('users:write') && <button>Crear usuario</button>}
  {isAuditor && <span className="badge">Modo solo lectura</span>}
  ```

---

## Usuarios de ejemplo

Tras importar `backend/database.sql` + `backend/schema_updates.sql`:

| Rol | Email | Contraseña (ejemplo, cambiar) |
|-----|-------|-------------------------------|
| Admin | `admin@nicaspot.com` | `admin123` |
| Auditor | `auditor@nicaspot.com` | `admin123` |

Un **Usuario** normal se crea desde el registro público (`/login` → "Crear cuenta").
