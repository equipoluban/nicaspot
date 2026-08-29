const UserModel = require('../models/UserModel');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { queueEmail } = require('../services/queue.service');
const { cacheUserSession } = require('../services/session.service');

const createToken = (userId, role) => {
    return jwt.sign(
        { user_id: userId, role: role },
        process.env.JWT_SECRET,
        { expiresIn: '30d' } // 30 días, igual que en PHP
    );
};

const setTokenCookie = (res, token) => {
    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000 // 30 días
    });
};

exports.login = async (req, res) => {
    try {
        let { email, password } = req.body;

        if (email) email = email.trim().toLowerCase();

        // Basic validation
        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Correo y contraseña requeridos.", data: null });
        }

        // Email format validation to prevent strange injections/XSS payloads
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(401).json({ success: false, message: "Correo o contraseña incorrecta.", data: null });
        }

        const userModel = new UserModel(req.tenant ? req.tenant.pool : null);
        const user = await userModel.findByEmailWithPassword(email);

        let passwordMatch = false;
        if (user) {
            passwordMatch = await bcrypt.compare(password, user.password || user.password_hash);
        } else {
            // Dummy compare to prevent timing attacks (user enumeration)
            await bcrypt.compare(password, '$2b$10$dummyDummyDummyDummyDummyDummyDummyDummyDummyDummyDum');
        }

        if (passwordMatch) {
            if (user.status === 'suspended') {
                return res.status(403).json({ success: false, message: 'Tu cuenta ha sido suspendida.' });
            }

            let accountRestored = false;
            if (user.status === 'pending_deletion') {
                await userModel.clearDeletionSchedule(user.id);
                accountRestored = true;
            }

            const token = createToken(user.id, user.role);

            // Guardar token en BD y cachear sesión en Redis
            await userModel.updateAuthToken(user.id, token);
            await cacheUserSession(user.id, { id: user.id, name: user.name, email: user.email, role: user.role });

            setTokenCookie(res, token);

            return res.status(200).json({
                success: true,
                message: accountRestored ? "Cuenta restaurada." : "Login exitoso.",
                data: {
                    accountRestored: accountRestored,
                    user: {
                        uid: String(user.id),
                        email: user.email,
                        displayName: user.name,
                        role: user.role
                    }
                }
            });
        } else {
            // Generic error message for both non-existent user and wrong password
            return res.status(401).json({ success: false, message: "Correo o contraseña incorrecta.", data: null });
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: `Error del servidor.`, data: null });
    }
};

exports.register = async (req, res) => {
    try {
        let { name, email, password } = req.body;

        if (name) name = name.trim();
        if (email) email = email.trim().toLowerCase();

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: "Todos los campos son obligatorios.", data: null });
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ success: false, message: "El formato del correo es inválido.", data: null });
        }

        const hash = await bcrypt.hash(password, 10);

        const userModel = new UserModel(req.tenant ? req.tenant.pool : null);
        
        try {
            const userId = await userModel.register(name, email, hash, 'user', 'active');
            const token = createToken(userId, 'user');

            await userModel.updateAuthToken(userId, token);
            await cacheUserSession(userId, { id: userId, name, email, role: 'user' });

            // Encolar correo de bienvenida en segundo plano
            queueEmail('EMAIL_WELCOME_FORM', { name, email }).catch(err => {
                console.warn('[Auth] Error encolando correo de bienvenida:', err.message);
            });

            setTokenCookie(res, token);

            return res.status(201).json({
                success: true,
                message: "Registro exitoso.",
                data: {
                    user: {
                        uid: String(userId),
                        email: email,
                        displayName: name,
                        role: "user",
                        profileImageUrl: null
                    }
                }
            });
        } catch (dbError) {
            if (dbError.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ success: false, message: "El email ya está registrado.", data: null });
            }
            throw dbError;
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

exports.googleLogin = async (req, res) => {
    try {
        let { email, name, google_uid, photo_url } = req.body;

        if (!email || !google_uid) {
            return res.status(400).json({ success: false, message: "Email y Google UID requeridos.", data: null });
        }
        
        email = email.trim();

        const userModel = new UserModel(req.tenant ? req.tenant.pool : null);
        let user = await userModel.findByEmailWithPassword(email);
        let isNewGoogleUser = false;

        if (!user) {
            // Usuario no existe, lo creamos
            isNewGoogleUser = true;
            const dummyPassword = await bcrypt.hash(google_uid + (process.env.JWT_SECRET || 'fallback'), 10);
            
            const insertId = await userModel.register(name || 'Usuario Google', email, dummyPassword, 'user', 'active', 'google');
            // Assuming register doesn't currently take photo_url, we should update it
            await userModel.updateProfileImage(insertId, photo_url || null);
            
            user = {
                id: insertId,
                name: name || 'Usuario Google',
                email: email,
                role: 'user',
                profile_image_url: photo_url || null
            };

            // Encolar correo de bienvenida para nuevo usuario Google
            queueEmail('EMAIL_WELCOME_GOOGLE', { name: user.name, email: user.email }).catch(err => {
                console.warn('[Auth] Error encolando correo Google:', err.message);
            });
        } else if (photo_url && !user.profile_image_url) {
            // Si el usuario existe pero no tiene foto, se la actualizamos
            await userModel.updateProfileImage(user.id, photo_url);
            user.profile_image_url = photo_url;
        }

        if (user.status === 'suspended') {
            return res.status(403).json({ success: false, message: 'Tu cuenta ha sido suspendida.' });
        }

        let accountRestored = false;
        if (user.status === 'pending_deletion') {
            await userModel.clearDeletionSchedule(user.id);
            accountRestored = true;
        }

        const token = createToken(user.id, user.role);

        await userModel.updateAuthToken(user.id, token);
        await cacheUserSession(user.id, { id: user.id, name: user.name, email: user.email, role: user.role });

        setTokenCookie(res, token);

        return res.status(200).json({
            success: true,
            message: accountRestored ? "Cuenta restaurada." : "Login con Google exitoso.",
            data: {
                accountRestored: accountRestored,
                user: {
                    uid: String(user.id),
                    email: user.email,
                    displayName: user.name,
                    role: user.role,
                    profileImageUrl: user.profile_image_url
                }
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: `Error del servidor: ${error.message}`, data: null });
    }
};

exports.logout = async (req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict'
    });
    return res.status(200).json({ success: true, message: "Sesión cerrada correctamente." });
};

exports.getMe = async (req, res) => {
    try {
        if (!req.user || !req.user.user_id) {
            return res.status(401).json({ success: false, message: "No autenticado." });
        }
        
        const userModel = new UserModel(req.tenant ? req.tenant.pool : null);
        const user = await userModel.findById(req.user.user_id);
        
        if (!user) {
            return res.status(404).json({ success: false, message: "Usuario no encontrado." });
        }
        
        return res.status(200).json({
            success: true,
            data: {
                user: {
                    uid: String(user.id),
                    email: user.email,
                    displayName: user.name,
                    role: user.role,
                    profileImageUrl: user.profile_image_url
                }
            }
        });
    } catch (error) {
        console.error("Error en getMe:", error);
        return res.status(500).json({ success: false, message: "Error al obtener perfil." });
    }
};

exports.ssoLogin = async (req, res) => {
    try {
        const { token } = req.body;
        if (!token) {
            return res.status(400).json({ success: false, message: "Token SSO requerido." });
        }

        // Verify the short-lived SSO JWT
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        if (!decoded.sso) {
            return res.status(401).json({ success: false, message: "Token SSO inválido." });
        }

        const userId = decoded.user_id;

        const userModel = new UserModel(req.tenant ? req.tenant.pool : null);
        const user = await userModel.findById(userId);

        if (!user || user.status === 'suspended') {
            return res.status(401).json({ success: false, message: "Usuario no válido o suspendido." });
        }

        const newToken = createToken(user.id, user.role);

        await userModel.updateAuthToken(user.id, newToken);
        await cacheUserSession(user.id, { id: user.id, name: user.name, email: user.email, role: user.role });

        setTokenCookie(res, newToken);

        return res.status(200).json({
            success: true,
            message: "Login SSO exitoso.",
            data: {
                user: {
                    uid: String(user.id),
                    email: user.email,
                    displayName: user.name,
                    role: user.role,
                    profileImageUrl: user.profile_image_url
                }
            }
        });

    } catch (error) {
        console.error("Error en SSO login:", error);
        return res.status(401).json({ success: false, message: "Token expirado o inválido." });
    }
};
