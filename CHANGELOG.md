# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/).

## [Unreleased]

### Added
- **Documentación técnica ampliada** (flujo de ramas + PRs + merge a `main`):
  - `README.md`: arquitectura de producción, tablas completas de variables de entorno,
    estructura modular y flujo de una petición autenticada.
  - `docs/API.md`: referencia REST de todos los routers con ejemplos `curl`.
  - `docs/uml/` + `docs/img/`: diagramas UML (casos de uso, actividades, clases) y ER,
    con fuentes Mermaid/SVG e imágenes renderizadas.
  - `docs/SECURITY.md`: validación, manejo de errores, protección de rutas/roles, sesión
    (JWT httpOnly + blacklist Redis + expiración); 2FA y `helmet` marcados como pendientes.
  - `docs/DEPLOYMENT.md` + `docker-compose.prod.yml`: despliegue en VPS con **2 contenedores
    Docker** (frontend nginx + backend Node) tras Cloudflare, con evidencia verificable de
    que `https://nicaspotni.com` está en producción.
  - `.gitattributes`: los binarios ya no sufren conversión de EOL (causa de los
    `src/assets/logo-*.png` corruptos).
- README técnico completo: descripción, stack, arquitectura, instalación y ejecución.
- `docs/DATABASE.md`: diagrama ER (Mermaid + imagen), diccionario de tablas y notas de
  normalización **hasta 3FN**.
- `docs/ROLES.md`: definición de los 3 roles (Admin, Usuario, Auditor) y matriz de permisos.
- `docs/INSTALL.md`: guía de instalación y ejecución local paso a paso + solución de problemas.
- Rol **Auditor** (`users.role`): acceso de solo lectura a paneles administrativos y logs.
  - Backend: `backend_node/config/roles.js`, `verifyRole()` y `verifyAdminOrAuditorReadOnly()`.
  - Frontend: `src/config/roles.js`, `src/security/RoleRoute.jsx`, helpers `hasRole/can/isAdmin/isAuditor`.
- `.env.example` para las variables del frontend (Vite).

### Changed
- `backend/database.sql` y `backend/schema_updates.sql`: `users.role` ENUM incluye `auditor`.
- Rutas `/users` y `/superadmin` protegidas por rol (`RoleRoute`).

### Removed
- 51 scripts de un solo uso (migraciones, seeds, fixes, scratch y pruebas manuales):
  `backend_node/migrate_*.js`, `run_*_migration*.js`, `saas_phase2_migration.js`,
  `scratch*.js`, `seed_html_templates.js`, `setup_media_table.js`, `update_*.js`,
  `create_*.js`, `fix_*schema.js`, `test_*.js`, `backend_node/migrations/`,
  `backend_node/tests/`, la mayoría de `backend_node/scripts/`, y en la raíz
  `extract_templates.*`, `parse_templates.cjs`, `replace_color_picker*.cjs`,
  `fix_*.{js,py,cjs}`, `fix-hover.cjs`, `update_defaults.cjs`,
  `update_schema.sql`, `update_products_schema.sql`, `user_templates.txt`,
  `extracted_templates.json`, `setup_admin.php`.
- Se conserva el esquema canónico: `backend/database.sql`,
  `backend/schema_updates.sql` y `backend_node/scripts/init_registry.sql`.

### Security
- `.env` y `.agents/mcp.json` excluidos del control de versiones (contenían claves).

## [0.1.0] — Initial Version
- Primera subida del proyecto NicaSpot al repositorio.
