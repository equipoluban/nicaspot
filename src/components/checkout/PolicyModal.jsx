import React from 'react';

export default function PolicyModal({ isOpen, onClose, type }) {
    if (!isOpen) return null;

    const policies = {
        refund: {
            title: 'Política de Reembolso y Devolución',
            icon: 'verified_user',
            badge: 'Garantía de Satisfacción',
            content: (
                <div className="space-y-4 text-on-surface-variant text-body-md">
                    <div className="p-4 bg-primary/10 rounded-2xl border border-primary/20 text-on-surface">
                        <strong className="text-primary font-bold block mb-1">Garantía de 7 Días</strong>
                        En NicaSpot creemos 100% en la calidad de nuestro servicio. Si por alguna razón no estás satisfecho con tu suscripción durante los primeros 7 días posteriores a tu primer cobro, te reembolsaremos el 100% de tu dinero.
                    </div>
                    
                    <h4 className="font-bold text-on-surface text-title-md mt-4">1. Condiciones Generales</h4>
                    <p>
                        Los reembolsos aplican exclusivamente para nuevas suscripciones en sus planes Pro o Enterprise adquiridos directamente en la plataforma.
                    </p>

                    <h4 className="font-bold text-on-surface text-title-md mt-4">2. Suscripciones Mensuales y Anuales</h4>
                    <ul className="list-disc pl-5 space-y-2">
                        <li><strong>Planes Mensuales:</strong> El reembolso solo puede solicitarse durante los primeros 7 días del primer mes de contratación.</li>
                        <li><strong>Planes Anuales:</strong> Puedes solicitar reembolso completo durante los primeros 7 días. Posterior a ese período, la cancelación detiene la renovación automática para el siguiente año sin reintegros parciales.</li>
                    </ul>

                    <h4 className="font-bold text-on-surface text-title-md mt-4">3. Proceso para Solicitar Reembolso</h4>
                    <p>
                        Envía un correo a <span className="text-primary font-bold">soporte@nicaspot.com</span> con tu número de factura y el correo registrado. Nuestro equipo procesará la solicitud en un plazo máximo de 24 a 48 horas hábiles.
                    </p>
                </div>
            )
        },
        terms: {
            title: 'Términos y Condiciones del Servicio',
            icon: 'gavel',
            badge: 'Acuerdo Legal de Uso',
            content: (
                <div className="space-y-4 text-on-surface-variant text-body-md">
                    <p>
                        Bienvenido a NicaSpot. Al contratar o utilizar cualquiera de nuestros planes, aceptas los siguientes términos de servicio:
                    </p>

                    <h4 className="font-bold text-on-surface text-title-md mt-4">1. Uso de la Plataforma y Catálogos</h4>
                    <p>
                        El usuario es el único propietario y responsable del contenido, imágenes, productos y precios publicados en sus catálogos digitales. Está terminantemente prohibida la comercialización de productos ilegales o no autorizados.
                    </p>

                    <h4 className="font-bold text-on-surface text-title-md mt-4">2. Pagos y Cobros Recurrentes</h4>
                    <p>
                        Al registrar una tarjeta de crédito/débito o cuenta PayPal para una suscripción, autorizas a NicaSpot a efectuar los cobros periódicos automáticos correspondientes al ciclo seleccionado (mensual o anual) hasta que decidas cancelar la suscripción desde tu panel de usuario.
                    </p>

                    <h4 className="font-bold text-on-surface text-title-md mt-4">3. Cancelación de Suscripciones</h4>
                    <p>
                        Puedes cancelar la renovación de tu suscripción en cualquier momento desde la sección <em>Mi Suscripción</em>. Mantendrás todos los beneficios activos hasta que expire el ciclo de facturación pagado en curso.
                    </p>

                    <h4 className="font-bold text-on-surface text-title-md mt-4">4. Disponibilidad y Soporte Técnico</h4>
                    <p>
                        NicaSpot garantiza un tiempo de actividad del 99.9% y provee soporte prioritario continuo por correo electrónico y canales oficiales.
                    </p>
                </div>
            )
        },
        privacy: {
            title: 'Política de Privacidad y Seguridad de Datos',
            icon: 'lock',
            badge: 'Protección de Datos',
            content: (
                <div className="space-y-4 text-on-surface-variant text-body-md">
                    <p>
                        En NicaSpot la confidencialidad y la protección de tus datos comerciales y personales son nuestra máxima prioridad.
                    </p>

                    <h4 className="font-bold text-on-surface text-title-md mt-4">1. Datos Financieros y Tarjetas</h4>
                    <p>
                        NicaSpot <strong>NUNCA almacena números completos de tarjetas de crédito o códigos de seguridad CVV</strong> en sus servidores. Toda la información de procesamiento es manejada a través de pasarelas con certificación PCI-DSS Nivel 1.
                    </p>

                    <h4 className="font-bold text-on-surface text-title-md mt-4">2. Uso de la Información</h4>
                    <p>
                        Tus datos de contacto (nombre, email, teléfono) se utilizan exclusivamente para la gestión de tu cuenta, emisión de facturas y notificaciones del servicio. Nunca vendemos ni compartimos tu información con terceros.
                    </p>

                    <h4 className="font-bold text-on-surface text-title-md mt-4">3. Cifrado y Respaldos</h4>
                    <p>
                        Toda la comunicación entre tu navegador y nuestros servidores viaja cifrada con protocolo SSL/TLS de 256 bits.
                    </p>
                </div>
            )
        }
    };

    const current = policies[type] || policies.terms;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-scrim/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-surface rounded-[28px] max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-outline-variant/30 overflow-hidden">
                {/* Header */}
                <div className="p-6 border-b border-outline-variant/20 flex items-center justify-between bg-surface-container-low">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                            <span className="material-symbols-outlined">{current.icon}</span>
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                                {current.badge}
                            </span>
                            <h3 className="text-title-lg font-bold text-on-surface mt-0.5">{current.title}</h3>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-9 h-9 rounded-full bg-surface-container-high hover:bg-surface-container-highest text-on-surface flex items-center justify-center transition-colors"
                    >
                        <span className="material-symbols-outlined text-[20px]">close</span>
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto flex-1">
                    {current.content}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-outline-variant/20 bg-surface-container-low flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 bg-primary text-on-primary font-bold rounded-full hover:bg-primary/90 transition-transform active:scale-95 shadow-sm"
                    >
                        Entendido y Aceptar
                    </button>
                </div>
            </div>
        </div>
    );
}
