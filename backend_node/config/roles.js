/**
 * Definición canónica de roles y permisos de NicaSpot.
 *
 * Roles del sistema (rúbrica):
 *   - admin   : control total.
 *   - user    : dueño de negocio; solo sus propios recursos.
 *   - auditor : acceso de SOLO LECTURA a paneles administrativos y logs.
 *
 * `customer` / `superadmin` son variantes históricas que se mapean a los
 * anteriores (customer ≈ user, superadmin ≈ admin) y se toleran por
 * compatibilidad con datos existentes.
 */

const ROLES = Object.freeze({
    ADMIN: 'admin',
    USER: 'user',
    AUDITOR: 'auditor',
});

// Roles con privilegios administrativos (pueden abrir el panel SuperAdmin).
const ADMIN_LEVEL_ROLES = Object.freeze(['admin', 'superadmin']);

// Roles que solo pueden leer (nunca escribir) en zonas administrativas.
const READ_ONLY_ROLES = Object.freeze(['auditor']);

/**
 * Matriz de permisos: acción -> roles autorizados.
 * Se usa tanto para documentar como para `roleCan()`.
 */
const PERMISSIONS = Object.freeze({
    // Recursos propios del usuario
    'catalog:manage-own':   ['admin', 'superadmin', 'user'],
    'product:manage-own':   ['admin', 'superadmin', 'user'],
    'order:manage-own':     ['admin', 'superadmin', 'user'],

    // Administración
    'users:read':           ['admin', 'superadmin', 'auditor'],
    'users:write':          ['admin', 'superadmin'],
    'tenants:read':         ['admin', 'superadmin', 'auditor'],
    'tenants:write':        ['admin', 'superadmin'],
    'catalog-reviews:read': ['admin', 'superadmin', 'auditor'],
    'catalog-reviews:write':['admin', 'superadmin'],
    'error-logs:read':      ['admin', 'superadmin', 'auditor'],
    'payment-settings:read':['admin', 'superadmin'],
    'payment-settings:write':['admin', 'superadmin'],
});

/** ¿El rol tiene concedido el permiso indicado? */
function roleCan(role, permission) {
    const allowed = PERMISSIONS[permission];
    return Array.isArray(allowed) && allowed.includes(role);
}

/** ¿El rol es de nivel administrador (acceso a panel SuperAdmin)? */
function isAdminLevel(role) {
    return ADMIN_LEVEL_ROLES.includes(role);
}

/** ¿El rol es de solo lectura en zonas administrativas? */
function isReadOnly(role) {
    return READ_ONLY_ROLES.includes(role);
}

module.exports = {
    ROLES,
    ADMIN_LEVEL_ROLES,
    READ_ONLY_ROLES,
    PERMISSIONS,
    roleCan,
    isAdminLevel,
    isReadOnly,
};
