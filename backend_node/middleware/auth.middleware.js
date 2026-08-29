const jwt = require('jsonwebtoken');
const { isTokenBlacklisted } = require('../services/session.service');
const { isAdminLevel, isReadOnly } = require('../config/roles');

const verifyToken = async (req, res, next) => {
    let token = req.cookies?.token || req.headers['authorization'];

    if (!token) {
        return res.status(401).json({ success: false, message: 'Acceso no autorizado. Token no proporcionado.', data: null });
    }

    if (token.startsWith('Bearer ')) {
        token = token.slice(7, token.length); // Remove Bearer prefix
    }

    try {
        // 1. Verificar si el token fue revocado en Redis (Blacklist)
        const isRevoked = await isTokenBlacklisted(token);
        if (isRevoked) {
            return res.status(401).json({ success: false, message: 'Sesión revocada o cerrada. Inicia sesión nuevamente.', data: null });
        }

        // 2. Verificar firma JWT
        jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
            if (err) {
                return res.status(401).json({ success: false, message: 'Token inválido o expirado.', data: null });
            }
            req.user = decoded; // { user_id, role, etc }
            next();
        });
    } catch (error) {
        console.error('Error en middleware de autenticación:', error);
        return res.status(500).json({ success: false, message: 'Error al verificar autenticación.' });
    }
};

const verifyAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ success: false, message: 'Permisos insuficientes. Se requiere rol de administrador.', data: null });
    }
};

/**
 * Factory: exige que el rol del usuario esté dentro de la lista permitida.
 *   router.get('/list', verifyRole(['admin', 'auditor']), ctrl.list)
 */
const verifyRole = (allowedRoles = []) => (req, res, next) => {
    if (req.user && allowedRoles.includes(req.user.role)) {
        return next();
    }
    return res.status(403).json({
        success: false,
        message: `Permisos insuficientes. Se requiere uno de los roles: ${allowedRoles.join(', ')}.`,
        data: null,
    });
};

/**
 * Zona administrativa con Auditor de solo lectura:
 *   - roles admin/superadmin: acceso total.
 *   - rol auditor: solo métodos de lectura (GET / HEAD).
 *   - resto: 403.
 */
const verifyAdminOrAuditorReadOnly = (req, res, next) => {
    const role = req.user?.role;

    if (isAdminLevel(role)) {
        return next();
    }

    if (isReadOnly(role)) {
        if (req.method === 'GET' || req.method === 'HEAD') {
            return next();
        }
        return res.status(403).json({
            success: false,
            message: 'El rol Auditor tiene acceso de solo lectura. No puede modificar datos.',
            data: null,
        });
    }

    return res.status(403).json({ success: false, message: 'Acceso denegado. Se requiere rol administrador o auditor.', data: null });
};

module.exports = { verifyToken, verifyAdmin, verifyRole, verifyAdminOrAuditorReadOnly };
