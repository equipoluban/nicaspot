const nodemailer = require('nodemailer');

let transporter = null;

const createTransporter = () => {
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
        return nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: parseInt(process.env.SMTP_PORT) || 465,
            secure: process.env.SMTP_SECURE === 'false' ? false : true,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            },
            tls: {
                rejectUnauthorized: false // Para compatibilidad con certificados de hosting compartido
            }
        });
    }

    // Modo Desarrollo / Fallback si aún no han configurado SMTP en el .env
    return {
        sendMail: async (mailOptions) => {
            console.log('\n================== ✉️ [EMAIL SIMULADO / DEV] ==================');
            console.log(`Para: ${mailOptions.to}`);
            console.log(`Asunto: ${mailOptions.subject}`);
            console.log(`De: ${mailOptions.from || process.env.SMTP_FROM || 'NicaSpot <no-reply@nicaspot.com>'}`);
            if (mailOptions.attachments && mailOptions.attachments.length > 0) {
                console.log(`📎 Adjuntos (${mailOptions.attachments.length}): ${mailOptions.attachments.map(a => a.filename).join(', ')}`);
            }
            console.log('--- Resumen Contenido ---');
            console.log(mailOptions.text || '(Contenido HTML proporcionado)');
            console.log('=================================================================\n');
            return { messageId: 'simulated-' + Date.now(), response: '250 Simulated OK' };
        },
        verify: async () => true
    };
};

transporter = createTransporter();

const sendMail = async ({ to, subject, html, text, attachments }) => {
    const fromAddress = process.env.SMTP_FROM || `"NicaSpot" <${process.env.SMTP_USER || 'no-reply@nicaspot.com'}>`;
    return await transporter.sendMail({
        from: fromAddress,
        to,
        subject,
        html,
        text: text || '',
        attachments: attachments || []
    });
};

module.exports = {
    transporter,
    sendMail
};
