const { redisClient, isRedisAvailable } = require('../config/redis');
const { sendMail } = require('../config/mailer');
const { generateInvoicePDF } = require('./pdf.service');
const templates = require('./emailTemplates');

const QUEUE_KEY = 'nicaspot:queue:emails';
const inMemoryQueue = [];
let isWorkerRunning = false;

/**
 * Encolar un trabajo de correo para ejecución asíncrona
 * @param {string} type - Tipo de correo (ej. 'EMAIL_WELCOME_FORM')
 * @param {object} data - Datos para la plantilla y destinatario
 */
const queueEmail = async (type, data) => {
    const job = {
        id: 'job_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
        type,
        data,
        attempts: 0,
        createdAt: new Date().toISOString()
    };

    try {
        if (isRedisAvailable()) {
            await redisClient.lpush(QUEUE_KEY, JSON.stringify(job));
            return { queued: true, engine: 'redis', jobId: job.id };
        }
    } catch (err) {
        console.warn('⚠️ [Queue] Error agregando job a Redis, usando cola en memoria:', err.message);
    }

    inMemoryQueue.push(job);
    return { queued: true, engine: 'memory', jobId: job.id };
};

/**
 * Procesar un trabajo individual de correo
 */
const processEmailJob = async (job) => {
    const { type, data } = job;
    const appUrl = process.env.APP_URL || 'https://nicaspot.com';

    let subject = 'Notificación de NicaSpot';
    let html = '';
    const attachments = [];

    switch (type) {
        case 'EMAIL_WELCOME_FORM':
            subject = `¡Bienvenido a NicaSpot, ${data.name}!`;
            html = templates.welcomeRegisterTemplate({ ...data, appUrl });
            break;

        case 'EMAIL_WELCOME_GOOGLE':
            subject = `¡Bienvenido a NicaSpot, ${data.name}!`;
            html = templates.welcomeGoogleTemplate({ ...data, appUrl });
            break;

        case 'EMAIL_PAYPAL_SUBSCRIPTION':
            subject = `Confirmación de Suscripción PRO - NicaSpot`;
            html = templates.paypalSubscriptionTemplate({ ...data, appUrl });
            try {
                const pdfBuffer = await generateInvoicePDF({
                    invoiceNumber: data.invoiceNumber || ('INV-' + Date.now()),
                    createdAt: data.createdAt || new Date(),
                    customerName: data.name,
                    customerEmail: data.email,
                    customerPhone: data.phone,
                    planName: data.planId ? `Plan ${data.planId.toUpperCase()}` : 'Plan PRO',
                    billingCycle: data.billingCycle || 'monthly',
                    amount: data.amount || 9.99,
                    paymentMethod: data.paymentMethod || 'PayPal / Tarjeta',
                    cardBrand: data.cardBrand,
                    cardLast4: data.cardLast4,
                    subscriptionId: data.subscriptionId,
                    status: 'PAGADO'
                });
                attachments.push({
                    filename: `Factura-${data.invoiceNumber || 'Suscripcion'}.pdf`,
                    content: pdfBuffer,
                    contentType: 'application/pdf'
                });
            } catch (pdfErr) {
                console.warn('[Queue Worker] Error adjuntando factura PDF:', pdfErr.message);
            }
            break;

        case 'EMAIL_ADMIN_TENANT':
            subject = `Tus credenciales de acceso para NicaSpot`;
            html = templates.adminCreatedTenantTemplate({ ...data, appUrl });
            break;

        case 'EMAIL_MANUAL_SUBSCRIPTION':
            subject = `Suscripción Activada - Plan ${data.planId?.toUpperCase() || 'PRO'}`;
            html = templates.manualSubscriptionTemplate({ ...data, appUrl });
            try {
                const pdfBuffer = await generateInvoicePDF({
                    invoiceNumber: data.invoiceNumber || ('INV-' + Date.now()),
                    createdAt: data.createdAt || new Date(),
                    customerName: data.name,
                    customerEmail: data.email,
                    customerPhone: data.phone,
                    planName: data.planId ? `Plan ${data.planId.toUpperCase()}` : 'Plan PRO',
                    billingCycle: data.durationYears ? `${data.durationYears}_year` : 'annual',
                    amount: data.amount || (data.durationYears ? 99.90 * data.durationYears : 99.90),
                    paymentMethod: 'Transferencia / Efectivo',
                    status: 'PAGADO'
                });
                attachments.push({
                    filename: `Factura-${data.invoiceNumber || 'Suscripcion'}.pdf`,
                    content: pdfBuffer,
                    contentType: 'application/pdf'
                });
            } catch (pdfErr) {
                console.warn('[Queue Worker] Error adjuntando factura PDF en suscripción manual:', pdfErr.message);
            }
            break;

        case 'EMAIL_SUBSCRIPTION_RENEWAL':
            subject = `Renovación Automática Exitosa - Plan ${data.planId?.toUpperCase() || 'PRO'}`;
            html = templates.paypalSubscriptionTemplate({ ...data, appUrl });
            try {
                const pdfBuffer = await generateInvoicePDF({
                    invoiceNumber: data.invoiceNumber || ('INV-' + Date.now()),
                    createdAt: data.createdAt || new Date(),
                    customerName: data.name,
                    customerEmail: data.email,
                    customerPhone: data.phone,
                    planName: data.planId ? `Plan ${data.planId.toUpperCase()}` : 'Plan PRO',
                    billingCycle: data.billingCycle || 'monthly',
                    amount: data.amount || 9.99,
                    paymentMethod: data.paymentMethod || 'Tarjeta Guardada (Renovación Automática)',
                    cardBrand: data.cardBrand,
                    cardLast4: data.cardLast4,
                    status: 'PAGADO'
                });
                attachments.push({
                    filename: `Factura-${data.invoiceNumber || 'Renovacion'}.pdf`,
                    content: pdfBuffer,
                    contentType: 'application/pdf'
                });
            } catch (pdfErr) {
                console.warn('[Queue Worker] Error adjuntando factura PDF en renovación:', pdfErr.message);
            }
            break;

        case 'EMAIL_PAYMENT_FAILED':
            subject = `⚠️ Acción requerida: No pudimos procesar tu pago - NicaSpot`;
            html = templates.paymentFailedTemplate({ ...data, appUrl });
            break;

        case 'EMAIL_ACCOUNT_DOWNGRADED':
            subject = `Tu cuenta ha sido cambiada al plan gratuito - NicaSpot`;
            html = templates.accountDowngradedTemplate({ ...data, appUrl });
            break;

        default:
            console.warn(`[Queue] Tipo de trabajo desconocido: ${type}`);
            return;
    }

    await sendMail({
        to: data.email,
        subject,
        html,
        attachments
    });

    console.log(`✉️ [Queue Worker] Correo '${type}' enviado exitosamente a: ${data.email}${attachments.length ? ` (con ${attachments.length} archivo PDF adjunto)` : ''}`);
};

/**
 * Worker en segundo plano que procesa la cola continuamente
 */
const startEmailWorker = () => {
    if (isWorkerRunning) return;
    isWorkerRunning = true;

    console.log('🚀 [Queue Worker] Worker de correos asíncronos iniciado.');

    const workerLoop = async () => {
        while (isWorkerRunning) {
            try {
                let job = null;

                // 1. Intentar obtener de Redis (RPOP)
                if (isRedisAvailable()) {
                    const rawJob = await redisClient.rpop(QUEUE_KEY);
                    if (rawJob) {
                        job = JSON.parse(rawJob);
                    }
                }

                // 2. Si no hay en Redis, revisar cola en memoria
                if (!job && inMemoryQueue.length > 0) {
                    job = inMemoryQueue.shift();
                }

                // 3. Procesar si hay trabajo
                if (job) {
                    try {
                        await processEmailJob(job);
                    } catch (jobErr) {
                        console.error(`❌ [Queue Worker] Fallo enviando correo (${job.id}):`, jobErr.message);
                        // Reintento si tiene menos de 3 intentos
                        if (job.attempts < 2) {
                            job.attempts += 1;
                            setTimeout(() => {
                                inMemoryQueue.push(job);
                            }, 5000 * job.attempts);
                        }
                    }
                } else {
                    // Si la cola está vacía, esperar 800ms antes del siguiente ciclo
                    await new Promise((resolve) => setTimeout(resolve, 800));
                }
            } catch (loopErr) {
                console.error('[Queue Worker] Error en ciclo del worker:', loopErr.message);
                await new Promise((resolve) => setTimeout(resolve, 2000));
            }
        }
    };

    workerLoop().catch(err => {
        console.error('[Queue Worker] Error fatal en worker loop:', err);
    });
};

module.exports = {
    queueEmail,
    startEmailWorker
};
