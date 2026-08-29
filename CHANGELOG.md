# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/).

## [Unreleased]

### Added
- README técnico completo: descripción, stack, arquitectura, instalación y ejecución.
- `docs/DATABASE.md`: diagrama ER (Mermaid), diccionario de tablas y notas de 2FN.
- `docs/ROLES.md`: definición de los 3 roles (Admin, Usuario, Auditor) y matriz de permisos.
- `docs/INSTALL.md`: guía de instalación y ejecución local paso a paso + solución de problemas.
- Rol **Auditor** (`users.role`): acceso de solo lectura a paneles administrativos y logs.
  - Backend: `backend_node/config/roles.js`, `verifyRole()` y `verifyAdminOrAuditorReadOnly()`.
  - Frontend: `src/config/roles.js`, `src/security/RoleRoute.jsx`, helpers `hasRole/can/isAdmin/isAuditor`.
- `.env.example` para las variables del frontend (Vite).

### Changed
- `backend/database.sql` y `backend/schema_updates.sql`: `users.role` ENUM incluye `auditor`.
- Rutas `/users` y `/superadmin` protegidas por rol (`RoleRoute`).

### Security
- `.env` y `.agents/mcp.json` excluidos del control de versiones (contenían claves).

## [0.1.0] — Initial Version
- Primera subida del proyecto NicaSpot al repositorio.
