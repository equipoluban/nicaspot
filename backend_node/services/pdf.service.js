const PDFDocument = require('pdfkit');

/**
 * Helper para cargar configuración de la plataforma
 */
async function getPlatformSettings() {
    const pool = require('../config/db');
    const [rows] = await pool.execute(`
        SELECT setting_key, setting_value 
        FROM platform_settings 
        WHERE setting_key IN (
            'invoice_issuer_name', 
            'invoice_issuer_ruc', 
            'invoice_issuer_email', 
            'invoice_issuer_web',
            'invoice_support_email'
        )
    `);
    
    const settings = {
        invoice_issuer_name: 'NicaSpot',
        invoice_issuer_ruc: '',
        invoice_issuer_email: '',
        invoice_issuer_web: '',
        invoice_support_email: ''
    };
    
    rows.forEach(r => {
        if (r.setting_value) {
            settings[r.setting_key] = r.setting_value;
        }
    });
    
    return settings;
}

/**
 * Genera una factura profesional en PDF como un Buffer binario.
 * @param {Object} invoiceData - Datos de la factura y del cliente
 * @returns {Promise<Buffer>} Buffer del documento PDF generado
 */
function generateInvoicePDF(invoiceData) {
    return new Promise(async (resolve, reject) => {
        try {
            const settings = await getPlatformSettings();
            
            const doc = new PDFDocument({ margin: 40, size: 'A4' });
            const buffers = [];

            doc.on('data', buffers.push.bind(buffers));
            doc.on('end', () => {
                const pdfBuffer = Buffer.concat(buffers);
                resolve(pdfBuffer);
            });
            doc.on('error', reject);

            const {
                invoiceNumber = 'INV-' + Date.now(),
                createdAt = new Date(),
                customerName = 'Cliente NicaSpot',
                customerEmail = 'cliente@nicaspot.com',
                customerPhone = '',
                planName = 'Plan Profesional',
                billingCycle = 'monthly', // 'monthly' | 'annual'
                amount = 9.99,
                paymentMethod = 'Tarjeta de Crédito',
                cardBrand = '',
                cardLast4 = '',
                subscriptionId = '',
                status = 'PAGADO'
            } = invoiceData;

            const isAnnual = billingCycle === 'annual' || billingCycle === '1_year' || billingCycle === '2_year';
            const formattedDate = new Date(createdAt).toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });

            // ─── Colores ─────────────────────────────────────────────────────────────
            const primaryColor = '#4f46e5';   // Índigo / Violeta NicaSpot
            const darkColor = '#1e293b';      // Texto principal
            const mutedColor = '#64748b';     // Texto secundario
            const lightBg = '#f8fafc';        // Fondo gris claro
            const successColor = '#10b981';   // Verde pagado
            const borderColor = '#e2e8f0';

            // ─── Header ──────────────────────────────────────────────────────────────
            // Fondo superior decorativo
            doc.rect(40, 40, 515, 60).fill(lightBg);

            // Título de la empresa o Logo
            try {
                const path = require('path');
                const fs = require('fs');
                // Intentar cargar el logo del login
                const logoPath = path.join(__dirname, '../../src/assets/nicaspot.png');
                if (fs.existsSync(logoPath)) {
                    doc.image(logoPath, 50, 48, { width: 120 });
                } else {
                    doc.fillColor(primaryColor)
                       .fontSize(22)
                       .font('Helvetica-Bold')
                       .text(settings.invoice_issuer_name || 'NicaSpot', 55, 52);
                }
            } catch (err) {
                doc.fillColor(primaryColor)
                   .fontSize(22)
                   .font('Helvetica-Bold')
                   .text(settings.invoice_issuer_name || 'NicaSpot', 55, 52);
            }

            doc.fillColor(mutedColor)
               .fontSize(10)
               .font('Helvetica')
               .text('Plataforma de catálogos en línea', 55, 76);

            // Badge "PAGADO"
            doc.rect(430, 52, 105, 26).fill(successColor);
            doc.fillColor('#ffffff')
               .fontSize(11)
               .font('Helvetica-Bold')
               .text(status.toUpperCase(), 430, 60, { width: 105, align: 'center' });

            // ─── Bloque de Factura y Fechas ──────────────────────────────────────────
            const startY = 120;
            doc.fillColor(darkColor)
               .fontSize(14)
               .font('Helvetica-Bold')
               .text('FACTURA DE SERVICIO', 40, startY);

            doc.fontSize(10).font('Helvetica');
            doc.fillColor(mutedColor).text('N° de Factura:', 40, startY + 20);
            doc.fillColor(darkColor).font('Helvetica-Bold').text(invoiceNumber, 120, startY + 20);

            doc.fillColor(mutedColor).font('Helvetica').text('Fecha de Emisión:', 40, startY + 36);
            doc.fillColor(darkColor).text(formattedDate, 135, startY + 36);

            doc.fillColor(mutedColor).text('Ciclo de Cobro:', 40, startY + 52);
            doc.fillColor(darkColor).font('Helvetica-Bold').text(isAnnual ? 'Anual (Recurrente)' : 'Mensual (Recurrente)', 125, startY + 52);

            // Emisor (Lado derecho)
            let emisorY = startY;
            doc.fillColor(darkColor)
               .fontSize(11)
               .font('Helvetica-Bold')
               .text('EMISOR:', 340, emisorY);
            emisorY += 16;

            doc.fontSize(9).font('Helvetica').fillColor(mutedColor);
            if (settings.invoice_issuer_name) {
                doc.text(settings.invoice_issuer_name, 340, emisorY);
                emisorY += 12;
            }
            if (settings.invoice_issuer_ruc) {
                doc.text(`RUC / ID Fiscal: ${settings.invoice_issuer_ruc}`, 340, emisorY);
                emisorY += 12;
            }
            if (settings.invoice_issuer_email) {
                doc.text(`Email: ${settings.invoice_issuer_email}`, 340, emisorY);
                emisorY += 12;
            }
            if (settings.invoice_issuer_web) {
                doc.text(`Web: ${settings.invoice_issuer_web}`, 340, emisorY);
            }

            // ─── Línea Divisoria ─────────────────────────────────────────────────────
            doc.moveTo(40, 200).lineTo(555, 200).strokeColor(borderColor).stroke();

            // ─── Datos del Cliente y Método de Pago ──────────────────────────────────
            const clientY = 215;
            doc.fillColor(darkColor)
               .fontSize(11)
               .font('Helvetica-Bold')
               .text('FACTURADO A:', 40, clientY);

            doc.fontSize(10).font('Helvetica-Bold').fillColor(darkColor).text(customerName, 40, clientY + 16);
            doc.font('Helvetica').fillColor(mutedColor).text(customerEmail, 40, clientY + 30);
            if (customerPhone) {
                doc.text(`Tel: ${customerPhone}`, 40, clientY + 44);
            }

            // Método de Pago
            doc.fillColor(darkColor)
               .fontSize(11)
               .font('Helvetica-Bold')
               .text('MÉTODO DE PAGO:', 340, clientY);

            let paymentDisplay = paymentMethod;
            if (cardLast4) {
                paymentDisplay = `${cardBrand || 'Tarjeta'} •••• ${cardLast4}`;
            } else if (subscriptionId) {
                paymentDisplay = `PayPal (${subscriptionId})`;
            }

            doc.fontSize(10).font('Helvetica').fillColor(mutedColor).text(paymentDisplay, 340, clientY + 16);
            doc.text('Estado: Cobro Aprobado y Conciliado', 340, clientY + 30);

            // ─── Tabla de Conceptos ──────────────────────────────────────────────────
            const tableTop = 295;
            // Header de tabla
            doc.rect(40, tableTop, 515, 25).fill(primaryColor);
            doc.fillColor('#ffffff')
               .fontSize(10)
               .font('Helvetica-Bold');
            doc.text('DESCRIPCIÓN DEL SERVICIO', 55, tableTop + 8);
            doc.text('PERÍODO', 300, tableTop + 8);
            doc.text('CANTIDAD', 400, tableTop + 8, { width: 60, align: 'center' });
            doc.text('TOTAL (USD)', 470, tableTop + 8, { width: 70, align: 'right' });

            // Fila del concepto
            const rowY = tableTop + 35;
            doc.rect(40, rowY - 5, 515, 45).fill(lightBg);
            doc.fillColor(darkColor)
               .fontSize(10)
               .font('Helvetica-Bold')
               .text(`Suscripción NicaSpot - ${planName.toUpperCase()}`, 55, rowY);

            doc.fontSize(8)
               .font('Helvetica')
               .fillColor(mutedColor)
               .text('Acceso a plataforma SaaS, catálogo digital, hosting y almacenamiento en la nube.', 55, rowY + 14);

            doc.fillColor(darkColor)
               .fontSize(9)
               .font('Helvetica')
               .text(isAnnual ? '1 Año' : '1 Mes', 300, rowY + 5);

            doc.text('1', 400, rowY + 5, { width: 60, align: 'center' });
            doc.font('Helvetica-Bold').text(`$${Number(amount).toFixed(2)}`, 470, rowY + 5, { width: 70, align: 'right' });

            // ─── Resumen de Totales ──────────────────────────────────────────────────
            const totalY = rowY + 60;
            const summaryX = 350;

            doc.fontSize(9).font('Helvetica').fillColor(mutedColor);
            doc.text('Subtotal:', summaryX, totalY);
            doc.fillColor(darkColor).text(`$${Number(amount).toFixed(2)}`, 470, totalY, { width: 70, align: 'right' });

            doc.fillColor(mutedColor).text('Impuestos (IVA 0%):', summaryX, totalY + 16);
            doc.fillColor(darkColor).text('$0.00', 470, totalY + 16, { width: 70, align: 'right' });

            doc.moveTo(summaryX, totalY + 34).lineTo(555, totalY + 34).strokeColor(borderColor).stroke();

            // Total Final Destacado
            doc.rect(summaryX - 10, totalY + 40, 215, 30).fill(lightBg);
            doc.fillColor(primaryColor)
               .fontSize(12)
               .font('Helvetica-Bold')
               .text('TOTAL PAGADO:', summaryX, totalY + 48);
            doc.text(`$${Number(amount).toFixed(2)} USD`, 450, totalY + 48, { width: 90, align: 'right' });

            // ─── Términos y Políticas ────────────────────────────────────────────────
            const policyY = 480;
            doc.rect(40, policyY, 515, 80).fill('#f1f5f9');
            doc.fillColor(darkColor)
               .fontSize(9)
               .font('Helvetica-Bold')
               .text('TÉRMINOS Y POLÍTICAS DE FACTURACIÓN', 55, policyY + 10);

            doc.fontSize(8)
               .font('Helvetica')
               .fillColor(mutedColor)
               .text('• Renovación Recurrente: Esta suscripción se renueva automáticamente según el ciclo contratado a menos que se cancele con anterioridad.', 55, policyY + 26)
               .text('• Política de Reembolso: NicaSpot ofrece una garantía de reembolso dentro de los primeros 7 días posteriores al pago inicial.', 55, policyY + 38);
               
            if (settings.invoice_support_email) {
                doc.text(`• Soporte Técnico: Si tienes dudas con esta factura, comunícate con nosotros a ${settings.invoice_support_email}.`, 55, policyY + 50);
            }

            // ─── Footer ──────────────────────────────────────────────────────────────
            const footerY = 740;
            doc.moveTo(40, footerY).lineTo(555, footerY).strokeColor(borderColor).stroke();
            doc.fontSize(8)
               .font('Helvetica')
               .fillColor(mutedColor)
               .text('Gracias por elegirnos para hacer crecer tu negocio online.', 40, footerY + 12, { align: 'center', width: 515 })
               .text('Documento generado electrónicamente. Válido sin firma autógrafa.', 40, footerY + 24, { align: 'center', width: 515 });

            doc.end();
        } catch (error) {
            reject(error);
        }
    });
}

module.exports = {
    generateInvoicePDF
};
