const cron = require('node-cron');
const pool = require('./config/db');
const { queueEmail } = require('./services/queue.service');
const { chargeViaBillingAgreement } = require('./services/paypalCharge.service');
const { degradeAccount } = require('./services/degradeAccount.service');

// ─── Helpers ───────────────────────────────────────────────────────────────────

const getPlanAmount = (planId, billingCycle) => {
    const isAnnual = billingCycle === 'annual';
    if (planId === 'pro') return isAnnual ? 99.90 : 9.99;
    if (planId === 'enterprise') return isAnnual ? 299.90 : 29.99;
    return 0;
};

const getPlanName = (planId, billingCycle) => {
    const cycle = billingCycle === 'annual' ? 'Anual' : 'Mensual';
    const name = planId === 'enterprise' ? 'Empresarial' : 'Profesional';
    return `Plan ${name} (${cycle})`;
};

// ─── Función principal de cobro ────────────────────────────────────────────────

const processBilling = async (sub, isRetry = false) => {
    const amount = getPlanAmount(sub.plan_id, sub.billing_cycle);
    const description = `Renovación ${getPlanName(sub.plan_id, sub.billing_cycle)} - NicaSpot`;
    const invoiceNumber = 'INV-RENEW-' + Date.now() + '-' + Math.floor(Math.random() * 1000);

    // ── Intentar cobro via PayPal Billing Agreement ──
    let chargeSuccess = false;
    let chargeError = null;

    if (sub.billing_agreement_id) {
        try {
            await chargeViaBillingAgreement(sub.billing_agreement_id, amount, description);
            chargeSuccess = true;
        } catch (err) {
            chargeError = err.message;
            console.warn(`[CRON] Cobro fallido para usuario ${sub.id} (${sub.email}): ${err.message}`);
        }
    } else {
        // Si no tiene billing_agreement_id, marcar como no cobrable
        console.warn(`[CRON] Usuario ${sub.id} (${sub.email}) no tiene billing_agreement_id. Activando gracia.`);
        chargeError = 'Sin método de pago guardado';
    }

    if (chargeSuccess) {
        // ── Cobro exitoso ────────────────────────────────
        const isAnnual = sub.billing_cycle === 'annual';
        const intervalSql = isAnnual ? 'INTERVAL 1 YEAR' : 'INTERVAL 1 MONTH';

        // Crear factura
        await pool.execute(
            `INSERT INTO invoices (invoice_number, user_id, amount, plan_id, billing_cycle, description, card_brand, card_last4, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'paid')`,
            [invoiceNumber, sub.id, amount, sub.plan_id, sub.billing_cycle || 'monthly', description, sub.card_brand || null, sub.last4 || null]
        );

        // Avanzar fecha de cobro y limpiar gracia
        await pool.execute(
            `UPDATE users 
             SET next_billing_date = DATE_ADD(next_billing_date, ${intervalSql}),
                 subscription_status = 'active'
             WHERE id = ?`,
            [sub.id]
        );

        // Limpiar registro de pago en gracia si existía
        await pool.execute(
            `UPDATE subscription_payments SET status = 'success', last_attempt_at = NOW()
             WHERE user_id = ? AND status IN ('pending', 'grace')`,
            [sub.id]
        );

        // Encolar correo de confirmación
        await queueEmail('EMAIL_SUBSCRIPTION_RENEWAL', {
            name: sub.name,
            email: sub.email,
            phone: sub.phone,
            planId: sub.plan_id,
            billingCycle: sub.billing_cycle,
            amount,
            invoiceNumber,
            cardBrand: sub.card_brand,
            cardLast4: sub.last4,
            subscriptionId: sub.billing_agreement_id || sub.paypal_subscription_id
        }).catch(err => console.warn(`[CRON] Error encolando correo de renovación:`, err.message));

        console.log(`[CRON] ✅ Cobro exitoso para ${sub.name} (${sub.email}). Factura: ${invoiceNumber}`);
        return { status: 'success', invoiceNumber };

    } else {
        // ── Cobro fallido ────────────────────────────────
        const graceEndsAt = new Date();
        graceEndsAt.setDate(graceEndsAt.getDate() + 3);

        // Verificar si ya tiene un registro de pago en gracia
        const [existing] = await pool.execute(
            `SELECT id, attempt_count, grace_period_ends_at FROM subscription_payments
             WHERE user_id = ? AND status IN ('pending', 'grace')
             ORDER BY id DESC LIMIT 1`,
            [sub.id]
        );

        if (existing.length > 0) {
            // Actualizar intento existente
            await pool.execute(
                `UPDATE subscription_payments 
                 SET attempt_count = attempt_count + 1, last_attempt_at = NOW(), status = 'grace'
                 WHERE id = ?`,
                [existing[0].id]
            );
        } else {
            // Crear nuevo registro de gracia
            await pool.execute(
                `INSERT INTO subscription_payments (user_id, amount, status, attempt_count, last_attempt_at, grace_period_ends_at)
                 VALUES (?, ?, 'grace', 1, NOW(), ?)`,
                [sub.id, amount, graceEndsAt]
            );

            // Marcar suscripción como en gracia en users
            await pool.execute(
                `UPDATE users SET subscription_status = 'past_due' WHERE id = ?`,
                [sub.id]
            );

            // Enviar correo de alerta (solo en el primer fallo)
            await queueEmail('EMAIL_PAYMENT_FAILED', {
                name: sub.name,
                email: sub.email,
                planId: sub.plan_id,
                billingCycle: sub.billing_cycle,
                amount,
                graceEndsAt: graceEndsAt.toLocaleDateString('es-NI'),
                errorReason: chargeError
            }).catch(err => console.warn(`[CRON] Error encolando correo de fallo de pago:`, err.message));
        }

        console.warn(`[CRON] ⚠️ Cobro fallido para ${sub.name} (${sub.email}). En período de gracia.`);
        return { status: 'grace' };
    }
};

// ─── Tarea Diaria a las 06:00 AM ───────────────────────────────────────────────
cron.schedule('0 6 * * *', async () => {
    console.log('\n[CRON] ==========================================');
    console.log('[CRON] Ejecutando verificación diaria (06:00)...');

    // ── 1. Limpieza de cuentas programadas para eliminación ──────────────────
    try {
        const [usersToDelete] = await pool.query(
            "SELECT id FROM users WHERE status = 'pending_deletion' AND deletion_scheduled_at <= NOW()"
        );

        for (const user of usersToDelete) {
            const userId = user.id;
            console.log(`[CRON] Eliminando cuenta ID: ${userId}`);
            const tables = ['subscription_payments', 'products', 'categories', 'catalogs', 'store_settings', 'payment_methods', 'invoices'];
            for (const table of tables) {
                try { await pool.query(`DELETE FROM ${table} WHERE user_id = ?`, [userId]); } catch (e) {}
            }
            await pool.query("DELETE FROM users WHERE id = ?", [userId]);
            console.log(`[CRON] ✅ Cuenta ID ${userId} eliminada.`);
        }
    } catch (error) {
        console.error('[CRON] Error durante limpieza de cuentas:', error);
    }

    // ── 2. Degradar cuentas con período de gracia VENCIDO ───────────────────
    try {
        const [expiredGrace] = await pool.query(`
            SELECT DISTINCT sp.user_id
            FROM subscription_payments sp
            WHERE sp.status = 'grace'
              AND sp.grace_period_ends_at < NOW()
        `);

        if (expiredGrace.length > 0) {
            console.log(`[CRON] ${expiredGrace.length} cuentas con gracia vencida. Degradando...`);
            for (const { user_id } of expiredGrace) {
                // Marcar el payment como failed antes de degradar
                await pool.execute(
                    `UPDATE subscription_payments SET status = 'failed' 
                     WHERE user_id = ? AND status = 'grace'`,
                    [user_id]
                );
                await degradeAccount(user_id);
            }
        } else {
            console.log('[CRON] No hay cuentas con gracia vencida.');
        }
    } catch (error) {
        console.error('[CRON] Error degradando cuentas vencidas:', error);
    }

    // ── 3. Reintentar cobros de cuentas en período de gracia ACTIVO ──────────
    try {
        const [inGrace] = await pool.query(`
            SELECT u.id, u.name, u.email, u.phone, u.plan_id, u.billing_cycle,
                   u.billing_agreement_id, u.paypal_subscription_id,
                   pm.card_brand, pm.last4
            FROM subscription_payments sp
            JOIN users u ON u.id = sp.user_id
            LEFT JOIN payment_methods pm ON u.default_payment_method_id = pm.id
            WHERE sp.status = 'grace'
              AND sp.grace_period_ends_at >= NOW()
              AND sp.attempt_count < 3
        `);

        if (inGrace.length > 0) {
            console.log(`[CRON] Reintentando cobro para ${inGrace.length} cuentas en gracia...`);
            for (const sub of inGrace) {
                await processBilling(sub, true);
            }
        }
    } catch (error) {
        console.error('[CRON] Error reintentando cobros en gracia:', error);
    }

    // ── 4. Cobros del día (suscripciones que vencen HOY) ────────────────────
    try {
        console.log('[CRON] Verificando suscripciones a renovar hoy...');

        const [dueSubscriptions] = await pool.query(`
            SELECT u.id, u.name, u.email, u.phone, u.plan_id, u.billing_cycle,
                   u.billing_agreement_id, u.paypal_subscription_id, u.next_billing_date,
                   pm.card_brand, pm.last4
            FROM users u
            LEFT JOIN payment_methods pm ON u.default_payment_method_id = pm.id
            WHERE u.subscription_status = 'active'
              AND u.plan_id NOT IN ('free', '', 'trial')
              AND u.next_billing_date IS NOT NULL
              AND DATE(u.next_billing_date) <= CURDATE()
        `);

        if (dueSubscriptions.length === 0) {
            console.log('[CRON] No hay suscripciones a renovar hoy.');
        } else {
            console.log(`[CRON] ${dueSubscriptions.length} suscripciones a procesar hoy.`);
            for (const sub of dueSubscriptions) {
                await processBilling(sub, false);
            }
        }
    } catch (renewError) {
        console.error('[CRON] Error procesando cobros del día:', renewError);
    }

    // ── 5. Expirar suscripciones manuales o de prueba (subscription_expires_at) ──
    try {
        const [expiredManual] = await pool.query(`
            SELECT id FROM users
            WHERE plan_id NOT IN ('free', '')
              AND billing_cycle = 'manual'
              AND subscription_expires_at IS NOT NULL
              AND subscription_expires_at <= NOW()
        `);

        if (expiredManual.length > 0) {
            console.log(`[CRON] ${expiredManual.length} suscripciones manuales vencidas. Degradando...`);
            for (const user of expiredManual) {
                await degradeAccount(user.id);
            }
        }
    } catch (manualError) {
        console.error('[CRON] Error expirando suscripciones manuales:', manualError);
    }

    console.log('[CRON] Verificación diaria finalizada.');
    console.log('[CRON] ==========================================\n');
});

console.log('🕒 [CRON] Tareas automatizadas inicializadas (06:00 AM diario).');



