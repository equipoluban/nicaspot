/**
 * Plantillas HTML profesionales y responsivas para NicaSpot
 */

const baseLayout = (content, previewText = '') => `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>NicaSpot</title>
  <style>
    body { margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b; }
    .container { max-width: 600px; margin: 30px auto; background: #ffffff; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.05); }
    .header { background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%); padding: 36px 30px; text-align: center; color: #ffffff; }
    .logo { font-size: 26px; font-weight: 900; letter-spacing: -0.5px; color: #ffffff; text-decoration: none; display: inline-block; }
    .logo span { color: #38bdf8; }
    .badge { display: inline-block; padding: 6px 14px; background: rgba(56, 189, 248, 0.15); border: 1px solid rgba(56, 189, 248, 0.3); border-radius: 999px; color: #38bdf8; font-size: 11px; font-weight: 700; text-transform: uppercase; margin-top: 10px; }
    .content { padding: 36px 30px; }
    h1 { font-size: 22px; font-weight: 800; color: #0f172a; margin-top: 0; margin-bottom: 16px; line-height: 1.3; }
    p { font-size: 15px; line-height: 1.6; color: #475569; margin: 0 0 16px; }
    .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 20px; margin: 24px 0; }
    .card-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #edf2f7; font-size: 14px; }
    .card-row:last-child { border-bottom: none; }
    .btn-container { text-align: center; margin: 30px 0 10px; }
    .btn { display: inline-block; padding: 14px 32px; background: #2563eb; color: #ffffff !important; text-decoration: none; border-radius: 12px; font-weight: 700; font-size: 15px; box-shadow: 0 4px 12px rgba(37,99,235,0.25); }
    .footer { padding: 24px 30px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #f1f5f9; background: #fafafa; }
  </style>
</head>
<body>
  ${previewText ? `<div style="display:none;font-size:1px;color:#f1f5f9;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">${previewText}</div>` : ''}
  <div class="container">
    <div class="header">
      <div class="logo">NICA<span>SPOT</span></div>
      <div><span class="badge">Plataforma de Catálogos & E-Commerce</span></div>
    </div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      <p style="margin: 0; font-size: 12px; color: #94a3b8;">© ${new Date().getFullYear()} NicaSpot. Todos los derechos reservados.</p>
      <p style="margin: 4px 0 0; font-size: 11px; color: #cbd5e1;">Has recibido este correo electrónico porque tu cuenta está registrada en nuestra plataforma.</p>
    </div>
  </div>
</body>
</html>
`;

/**
 * 1. Correo de Bienvenida por Registro con Formulario
 */
const welcomeRegisterTemplate = ({ name, email, appUrl = 'https://nicaspot.com' }) => {
    const content = `
      <h1>¡Bienvenido a NicaSpot, ${name}! 🎉</h1>
      <p>Tu cuenta ha sido creada exitosamente. Ya puedes empezar a crear catálogos interactivos, gestionar tu inventario y vender en línea con tu propio subdominio personalizado.</p>
      
      <div class="card">
        <div style="font-weight: 700; color: #1e293b; margin-bottom: 8px;">Tus datos de acceso:</div>
        <div style="font-size: 14px; color: #475569;"><strong>Correo Electrónico:</strong> ${email}</div>
        <div style="font-size: 14px; color: #475569; margin-top: 4px;"><strong>Plan Inicial:</strong> Plan Gratuito (FREE)</div>
      </div>

      <div class="btn-container">
        <a href="${appUrl}/login" class="btn">Ir a mi Panel de Control</a>
      </div>
      
      <p style="font-size: 13px; color: #64748b; text-align: center; margin-top: 20px;">
        ¿Tienes dudas o necesitas ayuda? Nuestro equipo de soporte está disponible para asistirte.
      </p>
    `;
    return baseLayout(content, `¡Bienvenido a NicaSpot, ${name}! Tu cuenta está lista.`);
};

/**
 * 2. Correo de Bienvenida por Inicio de Sesión con Google
 */
const welcomeGoogleTemplate = ({ name, email, appUrl = 'https://nicaspot.com' }) => {
    const content = `
      <h1>¡Bienvenido a NicaSpot, ${name}! 🚀</h1>
      <p>Te has registrado exitosamente con tu cuenta de Google. Ahora tienes acceso a todas las herramientas profesionales para potenciar tus ventas y catálogos en línea.</p>
      
      <div class="card">
        <div style="font-weight: 700; color: #1e293b; margin-bottom: 8px;">Resumen de tu cuenta:</div>
        <div style="font-size: 14px; color: #475569;"><strong>Usuario:</strong> ${name}</div>
        <div style="font-size: 14px; color: #475569; margin-top: 4px;"><strong>Email:</strong> ${email}</div>
        <div style="font-size: 14px; color: #475569; margin-top: 4px;"><strong>Método de Acceso:</strong> Google OAuth</div>
      </div>

      <div class="btn-container">
        <a href="${appUrl}/dashboard" class="btn">Entrar a NicaSpot</a>
      </div>
    `;
    return baseLayout(content, `¡Bienvenido a NicaSpot, ${name}!`);
};

/**
 * 3. Correo de Activación de Suscripción con PayPal
 */
const paypalSubscriptionTemplate = ({ name, email, planId, billingCycle, amount, subscriptionId, appUrl = 'https://nicaspot.com' }) => {
    const cycleLabel = billingCycle === 'annual' ? 'Anual' : 'Mensual';
    const planName = planId ? planId.toUpperCase() : 'PRO';

    const content = `
      <h1>¡Pago Confirmado y Plan Activado! 💎</h1>
      <p>Estimado(a) <strong>${name}</strong>, tu suscripción al plan <strong>${planName}</strong> ha sido activada correctamente a través de PayPal.</p>
      
      <div class="card">
        <div style="font-weight: 700; color: #1e293b; margin-bottom: 12px; font-size: 15px;">Detalles de la Suscripción:</div>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Plan:</td>
            <td style="padding: 6px 0; font-weight: 700; text-align: right; color: #0f172a;">${planName}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Ciclo de Facturación:</td>
            <td style="padding: 6px 0; font-weight: 600; text-align: right; color: #0f172a;">${cycleLabel}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Monto Procesado:</td>
            <td style="padding: 6px 0; font-weight: 700; text-align: right; color: #16a34a;">$${parseFloat(amount || 0).toFixed(2)} USD</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">ID de Suscripción PayPal:</td>
            <td style="padding: 6px 0; font-family: monospace; font-size: 12px; text-align: right; color: #64748b;">${subscriptionId || '-'}</td>
          </tr>
        </table>
      </div>

      <p>Todos los límites de tu cuenta han sido ampliados y cuentas con acceso total a temas premium, subdominios ilimitados y control total de pedidos.</p>

      <div class="btn-container">
        <a href="${appUrl}/dashboard" class="btn">Acceder a mis Beneficios PRO</a>
      </div>
    `;
    return baseLayout(content, `¡Tu suscripción al Plan ${planName} de NicaSpot está activa!`);
};

/**
 * 4. Correo de Cuenta Creada Manualmente por Superadmin
 */
const adminCreatedTenantTemplate = ({ name, email, password, planId, durationYears, appUrl = 'https://nicaspot.com' }) => {
    const planName = planId ? planId.toUpperCase() : 'FREE';
    const durationLabel = durationYears ? `${durationYears} año(s)` : 'Indefinido';

    const content = `
      <h1>¡Tu cuenta ha sido creada en NicaSpot! 🌟</h1>
      <p>Hola <strong>${name}</strong>, el equipo administrativo de NicaSpot te ha creado una cuenta empresarial para gestionar tus catálogos y ventas en línea.</p>
      
      <div class="card" style="background: #eff6ff; border-color: #bfdbfe;">
        <div style="font-weight: 700; color: #1e3a8a; margin-bottom: 10px; font-size: 15px;">Tus Credenciales de Acceso:</div>
        <div style="font-size: 14px; color: #1e40af; margin-bottom: 6px;"><strong>Email:</strong> ${email}</div>
        <div style="font-size: 14px; color: #1e40af; margin-bottom: 6px;"><strong>Contraseña Temporal:</strong> <code style="background:#ffffff; padding: 3px 8px; border-radius: 6px; font-weight: bold; border: 1px solid #bfdbfe;">${password}</code></div>
        <div style="font-size: 14px; color: #1e40af; margin-top: 8px;"><strong>Plan Asignado:</strong> Plan ${planName} (${durationLabel})</div>
      </div>

      <p style="font-size: 13px; color: #dc2626; font-weight: 600;">
        ⚠️ Por motivos de seguridad, te recomendamos cambiar tu contraseña una vez hayas ingresado a tu panel.
      </p>

      <div class="btn-container">
        <a href="${appUrl}/login" class="btn">Iniciar Sesión Ahora</a>
      </div>
    `;
    return baseLayout(content, `Tus credenciales de acceso para NicaSpot`);
};

/**
 * 5. Correo de Suscripción Activada / Renovada Manualmente
 */
const manualSubscriptionTemplate = ({ name, email, planId, durationYears, expiresAt, appUrl = 'https://nicaspot.com' }) => {
    const planName = planId ? planId.toUpperCase() : 'PRO';
    const expiryFormatted = expiresAt ? new Date(expiresAt).toLocaleDateString('es-NI', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Vigente';

    const content = `
      <h1>¡Tu Suscripción ha sido Activada! 🏆</h1>
      <p>Hola <strong>${name}</strong>, tu suscripción al plan <strong>${planName}</strong> ha sido registrada y activada manualmente con éxito.</p>
      
      <div class="card">
        <div style="font-weight: 700; color: #1e293b; margin-bottom: 12px; font-size: 15px;">Resumen del Plan:</div>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Plan:</td>
            <td style="padding: 6px 0; font-weight: 700; text-align: right; color: #0f172a;">${planName}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Periodo Contratado:</td>
            <td style="padding: 6px 0; font-weight: 600; text-align: right; color: #0f172a;">${durationYears} año(s)</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Fecha de Vencimiento:</td>
            <td style="padding: 6px 0; font-weight: 700; text-align: right; color: #2563eb;">${expiryFormatted}</td>
          </tr>
        </table>
      </div>

      <p>Ya puedes disfrutar de todas las funcionalidades empresariales de NicaSpot.</p>

      <div class="btn-container">
        <a href="${appUrl}/dashboard" class="btn">Ir a mi Panel de Control</a>
      </div>
    `;
    return baseLayout(content, `¡Suscripción al Plan ${planName} activada con éxito!`);
};

/**
 * 6. Correo de Fallo de Pago (Período de Gracia)
 */
const paymentFailedTemplate = ({ name, planId, billingCycle, amount, graceEndsAt }) => {
    const planName = planId === 'enterprise' ? 'Plan Empresarial' : 'Plan Profesional';
    const cycleStr = billingCycle === 'annual' ? 'Anual' : 'Mensual';
    const content = `
      <h1>⚠️ No pudimos procesar tu pago</h1>
      <p>Hola <strong>${name}</strong>, intentamos renovar tu suscripción de NicaSpot pero el cobro no fue exitoso.</p>
      <div class="card">
        <div class="card-row"><span>Plan</span><strong>${planName} (${cycleStr})</strong></div>
        <div class="card-row"><span>Monto</span><strong>$${parseFloat(amount).toFixed(2)} USD</strong></div>
        <div class="card-row"><span>Período de Gracia hasta</span><strong style="color:#ef4444;">${graceEndsAt}</strong></div>
      </div>
      <p>Tienes <strong>3 días</strong> para actualizar tu método de pago. Después de ese período, tu cuenta será degradada al plan gratuito y solo conservarás tu primer catálogo con los primeros 10 productos.</p>
      <div class="btn-container">
        <a href="https://nicaspot.com/perfil" class="btn" style="background:#ef4444;">Actualizar Método de Pago</a>
      </div>
      <p style="font-size:13px;color:#94a3b8;">Si ya actualizaste tu método de pago, ignora este mensaje. El sistema reintentará el cobro automáticamente.</p>
    `;
    return baseLayout(content, 'Acción requerida: No se pudo procesar tu pago');
};

/**
 * 7. Correo de Degradación de Cuenta
 */
const accountDowngradedTemplate = ({ name }) => {
    const content = `
      <h1>Tu cuenta ha sido degradada al plan gratuito</h1>
      <p>Hola <strong>${name}</strong>, debido a que no fue posible procesar el pago de tu suscripción dentro del período de gracia, tu cuenta ha sido cambiada al <strong>Plan Gratuito</strong>.</p>
      <div class="card">
        <div style="font-weight:700;color:#ef4444;margin-bottom:8px;">¿Qué cambió en tu cuenta?</div>
        <div class="card-row"><span>✅ Catálogo conservado</span><strong>Tu primer catálogo creado</strong></div>
        <div class="card-row"><span>📦 Productos visibles</span><strong>Primeros 10 productos del catálogo</strong></div>
        <div class="card-row"><span>❌ Catálogos adicionales</span><strong>Archivados (no visibles)</strong></div>
        <div class="card-row"><span>❌ Productos adicionales</span><strong>Ocultados</strong></div>
      </div>
      <p>Puedes reactivar tu suscripción en cualquier momento y todos tus datos serán restaurados automáticamente.</p>
      <div class="btn-container">
        <a href="https://nicaspot.com/suscripcion" class="btn" style="background:#22c55e;">Reactivar mi suscripción</a>
      </div>
    `;
    return baseLayout(content, 'Tu cuenta ha sido degradada al plan gratuito');
};

module.exports = {
    welcomeRegisterTemplate,
    welcomeGoogleTemplate,
    paypalSubscriptionTemplate,
    adminCreatedTenantTemplate,
    manualSubscriptionTemplate,
    paymentFailedTemplate,
    accountDowngradedTemplate
};

