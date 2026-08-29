const pool = require('../config/db');

// Función auxiliar para detectar la marca de la tarjeta según el número
function detectCardBrand(number) {
    const cleaned = (number || '').replace(/\D/g, '');
    if (/^4/.test(cleaned)) return 'Visa';
    if (/^5[1-5]/.test(cleaned) || /^2[2-7]/.test(cleaned)) return 'Mastercard';
    if (/^3[47]/.test(cleaned)) return 'American Express';
    if (/^6(?:011|5)/.test(cleaned)) return 'Discover';
    return 'Tarjeta';
}

// Algoritmo de Luhn para validación básica de tarjeta
function validateLuhn(number) {
    const cleaned = (number || '').replace(/\D/g, '');
    if (cleaned.length < 13 || cleaned.length > 19) return false;
    let sum = 0;
    let shouldDouble = false;
    for (let i = cleaned.length - 1; i >= 0; i--) {
        let digit = parseInt(cleaned.charAt(i), 10);
        if (shouldDouble) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }
        sum += digit;
        shouldDouble = !shouldDouble;
    }
    return sum % 10 === 0;
}

// Obtener todas las tarjetas guardadas del usuario
exports.getPaymentMethods = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const [methods] = await pool.execute(
            'SELECT id, card_brand, last4, cardholder_name, exp_month, exp_year, is_default, created_at FROM payment_methods WHERE user_id = ? ORDER BY is_default DESC, created_at DESC',
            [userId]
        );
        res.json({ success: true, data: methods });
    } catch (error) {
        console.error('Error obteniendo métodos de pago:', error);
        res.status(500).json({ success: false, message: 'Error de servidor: ' + error.message });
    }
};

// Agregar un nuevo método de pago (Tarjeta)
exports.addPaymentMethod = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { cardNumber, cardholderName, expMonth, expYear, cvv, isDefault } = req.body;

        if (!cardNumber || !cardholderName || !expMonth || !expYear) {
            return res.status(400).json({ success: false, message: 'Todos los datos de la tarjeta son obligatorios.' });
        }

        const cleanedNumber = cardNumber.replace(/\D/g, '');
        if (!validateLuhn(cleanedNumber)) {
            return res.status(400).json({ success: false, message: 'El número de tarjeta no es válido.' });
        }

        const month = parseInt(expMonth, 10);
        const year = parseInt(expYear, 10);
        const currentYear = new Date().getFullYear();
        const currentMonth = new Date().getMonth() + 1;

        if (month < 1 || month > 12) {
            return res.status(400).json({ success: false, message: 'El mes de expiración debe estar entre 01 y 12.' });
        }

        const normalizedYear = year < 100 ? 2000 + year : year;
        if (normalizedYear < currentYear || (normalizedYear === currentYear && month < currentMonth)) {
            return res.status(400).json({ success: false, message: 'La tarjeta está vencida.' });
        }

        const brand = detectCardBrand(cleanedNumber);
        const last4 = cleanedNumber.slice(-4);
        const token = 'tok_' + Math.random().toString(36).substr(2, 16);

        // Verificar si el usuario ya tiene tarjetas guardadas
        const [existing] = await pool.execute('SELECT id FROM payment_methods WHERE user_id = ?', [userId]);
        const shouldBeDefault = isDefault || existing.length === 0;

        if (shouldBeDefault) {
            await pool.execute('UPDATE payment_methods SET is_default = 0 WHERE user_id = ?', [userId]);
        }

        const [result] = await pool.execute(
            'INSERT INTO payment_methods (user_id, card_brand, last4, cardholder_name, exp_month, exp_year, is_default, payment_token) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [userId, brand, last4, cardholderName.trim().toUpperCase(), month, normalizedYear, shouldBeDefault ? 1 : 0, token]
        );

        if (shouldBeDefault) {
            await pool.execute('UPDATE users SET default_payment_method_id = ? WHERE id = ?', [result.insertId, userId]);
        }

        res.status(201).json({
            success: true,
            message: 'Método de pago guardado exitosamente.',
            data: {
                id: result.insertId,
                card_brand: brand,
                last4,
                cardholder_name: cardholderName.trim().toUpperCase(),
                exp_month: month,
                exp_year: normalizedYear,
                is_default: shouldBeDefault ? 1 : 0
            }
        });
    } catch (error) {
        console.error('Error guardando método de pago:', error);
        res.status(500).json({ success: false, message: 'Error de servidor: ' + error.message });
    }
};

// Establecer tarjeta como predeterminada
exports.setDefaultPaymentMethod = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const methodId = req.params.id;

        const [found] = await pool.execute('SELECT id FROM payment_methods WHERE id = ? AND user_id = ?', [methodId, userId]);
        if (!found.length) {
            return res.status(404).json({ success: false, message: 'Método de pago no encontrado.' });
        }

        await pool.execute('UPDATE payment_methods SET is_default = 0 WHERE user_id = ?', [userId]);
        await pool.execute('UPDATE payment_methods SET is_default = 1 WHERE id = ? AND user_id = ?', [methodId, userId]);
        await pool.execute('UPDATE users SET default_payment_method_id = ? WHERE id = ?', [methodId, userId]);

        res.json({ success: true, message: 'Tarjeta establecida como predeterminada.' });
    } catch (error) {
        console.error('Error estableciendo tarjeta predeterminada:', error);
        res.status(500).json({ success: false, message: 'Error de servidor: ' + error.message });
    }
};

// Eliminar tarjeta guardada
exports.deletePaymentMethod = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const methodId = req.params.id;

        const [found] = await pool.execute('SELECT is_default FROM payment_methods WHERE id = ? AND user_id = ?', [methodId, userId]);
        if (!found.length) {
            return res.status(404).json({ success: false, message: 'Método de pago no encontrado.' });
        }

        const wasDefault = found[0].is_default;
        await pool.execute('DELETE FROM payment_methods WHERE id = ? AND user_id = ?', [methodId, userId]);

        // Si era la predeterminada, asignar la siguiente más reciente como predeterminada
        if (wasDefault) {
            const [remaining] = await pool.execute('SELECT id FROM payment_methods WHERE user_id = ? ORDER BY created_at DESC LIMIT 1', [userId]);
            if (remaining.length > 0) {
                await pool.execute('UPDATE payment_methods SET is_default = 1 WHERE id = ?', [remaining[0].id]);
                await pool.execute('UPDATE users SET default_payment_method_id = ? WHERE id = ?', [remaining[0].id, userId]);
            } else {
                await pool.execute('UPDATE users SET default_payment_method_id = NULL WHERE id = ?', [userId]);
            }
        }

        res.json({ success: true, message: 'Método de pago eliminado exitosamente.' });
    } catch (error) {
        console.error('Error eliminando método de pago:', error);
        res.status(500).json({ success: false, message: 'Error de servidor: ' + error.message });
    }
};
