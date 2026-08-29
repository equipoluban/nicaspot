const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verifyToken } = require('../middleware/auth.middleware');
const { queueEmail } = require('../services/queue.service');
const { createBillingAgreementToken, executeBillingAgreement } = require('../services/paypalCharge.service');

// Obtener configuración de PayPal y Plan IDs para el frontend
router.get('/config', async (req, res) => {
    try {
        const [settings] = await pool.execute(`
            SELECT setting_key, setting_value 
            FROM platform_settings 
            WHERE setting_key IN (
                'paypal_client_id',
                'paypal_mode',
                'paypal_plan_pro_monthly',
                'paypal_plan_pro_annual',
                'paypal_plan_enterprise_monthly',
                'paypal_plan_enterprise_annual'
            )
        `);

        const map = {};
        settings.forEach(s => {
            map[s.setting_key] = s.setting_value;
        });

        const clientId = map.paypal_client_id || '';
        const mode = map.paypal_mode || 'sandbox';

        res.json({
            success: true,
            data: {
                clientId,
                mode,
                isConfigured: Boolean(clientId && (map.paypal_plan_pro_monthly || map.paypal_plan_pro_annual)),
                plans: {
                    pro: {
                        monthly: map.paypal_plan_pro_monthly || '',
                        annual: map.paypal_plan_pro_annual || ''
                    },
                    enterprise: {
                        monthly: map.paypal_plan_enterprise_monthly || '',
                        annual: map.paypal_plan_enterprise_annual || ''
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error obteniendo configuración de PayPal:', error);
        res.status(500).json({ success: false, message: 'Error obteniendo configuración de PayPal' });
    }
});

// El frontend completó el flujo de Checkout (PayPal o Tarjeta) y nos envía los datos
router.post('/save-subscription', verifyToken, async (req, res) => {
    try {
        const { subscriptionID, plan_id, billing_cycle, amount, card_brand, card_last4, payment_method_id } = req.body;
        const userId = req.user.user_id;

        if (!subscriptionID || !plan_id) {
            return res.status(400).json({ success: false, message: 'Faltan datos de la suscripción' });
        }

        const cycle = billing_cycle === 'annual' ? 'annual' : 'monthly';
        const finalAmount = amount || (plan_id === 'pro' ? (cycle === 'annual' ? 99.90 : 9.99) : 0);

        // Actualizamos el usuario en la BD con próxima fecha de facturación
        const intervalSql = cycle === 'annual' ? 'INTERVAL 1 YEAR' : 'INTERVAL 1 MONTH';
        await pool.execute(
            `UPDATE users 
             SET plan_id = ?, 
                 subscription_status = 'active', 
                 paypal_subscription_id = ?, 
                 billing_cycle = ?,
                 next_billing_date = DATE_ADD(NOW(), ${intervalSql}),
                 default_payment_method_id = COALESCE(?, default_payment_method_id)
             WHERE id = ?`,
            [plan_id, subscriptionID, cycle, payment_method_id || null, userId]
        );

        // Generar la factura inicial
        const invoiceNumber = 'INV-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
        const description = `Plan ${plan_id.toUpperCase()} ${cycle === 'annual' ? 'Anual' : 'Mensual'} (Renovación automática)`;
        
        await pool.execute(
            "INSERT INTO invoices (invoice_number, user_id, amount, plan_id, billing_cycle, description, card_brand, card_last4, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'paid')",
            [invoiceNumber, userId, finalAmount, plan_id, cycle, description, card_brand || null, card_last4 || null]
        );

        // Obtener datos del usuario para encolar correo con PDF
        const [users] = await pool.execute("SELECT name, email, phone FROM users WHERE id = ?", [userId]);
        if (users.length > 0) {
            queueEmail('EMAIL_PAYPAL_SUBSCRIPTION', {
                name: users[0].name,
                email: users[0].email,
                phone: users[0].phone,
                planId: plan_id,
                billingCycle: cycle,
                amount: finalAmount,
                subscriptionId: subscriptionID,
                invoiceNumber: invoiceNumber,
                cardBrand: card_brand,
                cardLast4: card_last4,
                paymentMethod: card_last4 ? `${card_brand || 'Tarjeta'} •••• ${card_last4}` : `PayPal (${subscriptionID})`
            }).catch(err => console.warn('[PayPal] Error encolando correo:', err.message));
        }

        res.json({ 
            success: true, 
            message: 'Suscripción activada exitosamente', 
            invoice_number: invoiceNumber 
        });
    } catch (error) {
        console.error('Error guardando suscripción:', error);
        res.status(500).json({ success: false, message: 'Error del servidor: ' + error.message });
    }
});

router.post('/cancel-subscription', verifyToken, async (req, res) => {
    try {
        const userId = req.user.user_id;
        
        await pool.execute(
            "UPDATE users SET subscription_status = 'canceled' WHERE id = ?",
            [userId]
        );

        res.json({ success: true, message: 'Suscripción cancelada exitosamente. Conservarás los beneficios hasta el final de tu ciclo de facturación actual.' });
    } catch (error) {
        console.error('Error cancelando suscripción:', error);
        res.status(500).json({ success: false, message: 'Error del servidor' });
    }
});

// ─── Billing Agreement (cobros recurrentes manuales con tarjeta via vault) ────

// 1. Crear token de Billing Agreement
router.post('/create-billing-agreement-token', verifyToken, async (req, res) => {
    try {
        const { plan_id, billing_cycle } = req.body;
        const planName = plan_id === 'enterprise' ? 'Plan Empresarial' : 'Plan Profesional';
        const cycleStr = billing_cycle === 'annual' ? 'Anual' : 'Mensual';
        const baseUrl = process.env.APP_URL || 'http://localhost:5173';

        const agreementToken = await createBillingAgreementToken(
            `NicaSpot - ${planName} (${cycleStr})`,
            `${baseUrl}/checkout/success`,
            `${baseUrl}/checkout/cancel`
        );

        const approvalUrl = agreementToken.links?.find(l => l.rel === 'approval_url')?.href;
        res.json({ success: true, data: { tokenId: agreementToken.token_id, approvalUrl } });
    } catch (error) {
        console.error('Error creando billing agreement token:', error.response?.data || error.message);
        res.status(500).json({ success: false, message: 'Error creando acuerdo de pago: ' + error.message });
    }
});

// 2. Ejecutar el Billing Agreement despues de que el cliente aprueba
router.post('/execute-billing-agreement', verifyToken, async (req, res) => {
    try {
        const { token, plan_id, billing_cycle, amount, card_brand, card_last4, payment_method_id } = req.body;
        const userId = req.user.user_id;

        if (!token || !plan_id) return res.status(400).json({ success: false, message: 'Faltan datos del acuerdo de pago.' });

        const agreement = await executeBillingAgreement(token);
        const billingAgreementId = agreement.id;

        const cycle = billing_cycle === 'annual' ? 'annual' : 'monthly';
        const finalAmount = amount || (plan_id === 'pro' ? (cycle === 'annual' ? 99.90 : 9.99) : (cycle === 'annual' ? 299.90 : 29.99));
        const intervalSql = cycle === 'annual' ? 'INTERVAL 1 YEAR' : 'INTERVAL 1 MONTH';

        await pool.execute(
            `UPDATE users SET plan_id = ?, subscription_status = 'active', billing_agreement_id = ?,
             paypal_subscription_id = ?, billing_cycle = ?,
             next_billing_date = DATE_ADD(NOW(), ${intervalSql}),
             default_payment_method_id = COALESCE(?, default_payment_method_id)
             WHERE id = ?`,
            [plan_id, billingAgreementId, billingAgreementId, cycle, payment_method_id || null, userId]
        );

        const invoiceNumber = 'INV-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
        const description = `Plan ${plan_id === 'enterprise' ? 'Empresarial' : 'Profesional'} ${cycle === 'annual' ? 'Anual' : 'Mensual'} (Activacion)`;

        await pool.execute(
            `INSERT INTO invoices (invoice_number, user_id, amount, plan_id, billing_cycle, description, card_brand, card_last4, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'paid')`,
            [invoiceNumber, userId, finalAmount, plan_id, cycle, description, card_brand || 'PayPal', card_last4 || null]
        );

        const [users] = await pool.execute('SELECT name, email, phone FROM users WHERE id = ?', [userId]);
        if (users.length > 0) {
            queueEmail('EMAIL_PAYPAL_SUBSCRIPTION', {
                name: users[0].name, email: users[0].email, phone: users[0].phone,
                planId: plan_id, billingCycle: cycle, amount: finalAmount,
                subscriptionId: billingAgreementId, invoiceNumber,
                cardBrand: card_brand, cardLast4: card_last4,
                paymentMethod: card_last4 ? `${card_brand || 'Tarjeta'} \u2022\u2022\u2022\u2022 ${card_last4}` : 'PayPal Vault'
            }).catch(err => console.warn('[PayPal] Error encolando correo:', err.message));
        }

        res.json({ success: true, message: 'Suscripcion activada', invoice_number: invoiceNumber, billing_agreement_id: billingAgreementId });
    } catch (error) {
        console.error('Error ejecutando billing agreement:', error.response?.data || error.message);
        res.status(500).json({ success: false, message: 'Error activando la suscripcion: ' + error.message });
    }
});

// Webhook para recibir eventos de PayPal
router.post('/webhook', express.json(), async (req, res) => {
    try {
        const event = req.body;
        void('Webhook de PayPal recibido:', event.event_type);

        const resource = event.resource;

        if (event.event_type === 'BILLING.SUBSCRIPTION.CANCELLED' || event.event_type === 'BILLING.SUBSCRIPTION.SUSPENDED') {
            const subscriptionId = resource.id;
            await pool.execute(
                "UPDATE users SET plan_id = 'free', subscription_status = 'canceled' WHERE paypal_subscription_id = ?",
                [subscriptionId]
            );
        } else if (event.event_type === 'BILLING.SUBSCRIPTION.ACTIVATED') {
            const subscriptionId = resource.id;
            await pool.execute(
                "UPDATE users SET subscription_status = 'active' WHERE paypal_subscription_id = ?",
                [subscriptionId]
            );
        } else if (event.event_type === 'PAYMENT.SALE.COMPLETED') {
            // Generar factura de renovación
            const subscriptionId = resource.billing_agreement_id;
            const amount = resource.amount.total;
            
            // Buscar usuario
            const [users] = await pool.execute("SELECT id, plan_id, billing_cycle FROM users WHERE paypal_subscription_id = ?", [subscriptionId]);
            if (users.length > 0) {
                const user = users[0];
                const invoiceNumber = 'INV-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
                const description = `Renovación Automática - Plan ${user.plan_id.toUpperCase()} ${user.billing_cycle}`;
                
                await pool.execute(
                    "INSERT INTO invoices (invoice_number, user_id, amount, plan_id, billing_cycle, description) VALUES (?, ?, ?, ?, ?, ?)",
                    [invoiceNumber, user.id, amount, user.plan_id, user.billing_cycle, description]
                );
            }
        }

        res.status(200).send('Webhook recibido');
    } catch (error) {
        console.error('Error procesando webhook de PayPal:', error);
        res.status(500).send('Error');
    }
});

module.exports = router;
