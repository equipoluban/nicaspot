/**
 * Roles y permisos del frontend (espejo de backend_node/config/roles.js).
 *
 *   - admin   : control total.
 *   - user    : dueño de negocio; solo sus propios recursos.
 *   - auditor : SOLO LECTURA de paneles administrativos y logs.
 *
 * `customer` ≈ user y `superadmin` ≈ admin (variantes históricas).
 */

export const ROLES = Object.freeze({
  ADMIN: 'admin',
  USER: 'user',
  AUDITOR: 'auditor',
});

export const ADMIN_LEVEL_ROLES = Object.freeze(['admin', 'superadmin']);
export const READ_ONLY_ROLES = Object.freeze(['auditor']);

// Acción -> roles autorizados.
export const PERMISSIONS = Object.freeze({
  'catalog:manage-own': ['admin', 'superadmin', 'user'],
  'product:manage-own': ['admin', 'superadmin', 'user'],
  'order:manage-own': ['admin', 'superadmin', 'user'],

  'users:read': ['admin', 'superadmin', 'auditor'],
  'users:write': ['admin', 'superadmin'],
  'admin-panel:read': ['admin', 'superadmin', 'auditor'],
  'admin-panel:write': ['admin', 'superadmin'],
});

export function roleCan(role, permission) {
  const allowed = PERMISSIONS[permission];
  return Array.isArray(allowed) && allowed.includes(role);
}

export function isAdminLevel(role) {
  return ADMIN_LEVEL_ROLES.includes(role);
}

export function isReadOnly(role) {
  return READ_ONLY_ROLES.includes(role);
}
