import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const PrivacyPolicy = () => {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Políticas de Privacidad - NicaSpot";
  }, []);

  return (
    <div className="bg-[#faf9fb] text-gray-900 min-h-screen flex flex-col font-sans">
      <header className="bg-white w-full top-0 sticky border-b border-gray-200 z-50">
        <div className="flex justify-between items-center px-4 md:px-10 py-4 max-w-[1440px] mx-auto h-16">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-600 hover:text-[#647214] font-medium transition-colors">
            <span className="material-symbols-outlined">arrow_back</span>
            Regresar
          </button>
          <div className="font-bold text-[#647214] text-xl">NicaSpot</div>
          <div className="w-24"></div>
        </div>
      </header>

      <main className="flex-grow w-full max-w-4xl mx-auto px-4 md:px-10 py-12 md:py-20">
        <div className="space-y-12">
          <header className="space-y-4 border-b-2 border-[#647214] pb-8">
            <p className="font-bold text-[#647214] uppercase tracking-wider text-sm mb-2">Información Legal</p>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900">Políticas de Privacidad</h1>
            <p className="text-lg text-gray-600">
              En NicaSpot, estamos comprometidos con la protección de tu privacidad y con garantizar la transparencia en el manejo de tu información.
            </p>
            <p className="text-sm text-gray-400 mt-4">Última actualización: Agosto 2026</p>
          </header>

          <article className="space-y-16">
            <section className="grid md:grid-cols-12 gap-8 items-start">
              <div className="md:col-span-4 sticky top-24">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#647214]">database</span>
                  Recopilación de Información
                </h2>
              </div>
              <div className="md:col-span-8 bg-white p-8 border border-gray-200 rounded-xl shadow-sm">
                <p className="text-gray-600 mb-4">
                  Recopilamos información para proporcionar mejores servicios a todos nuestros usuarios (comercios y emprendedores en Nicaragua). Los tipos de información personal que obtenemos incluyen:
                </p>
                <ul className="space-y-4 text-gray-600">
                  <li className="flex items-start gap-3">
                    <span className="w-2 h-2 rounded-full bg-[#647214] mt-2 flex-shrink-0"></span>
                    <span><strong>Información de la Cuenta:</strong> Nombre de tu negocio, correo electrónico, subdominio elegido y detalles de facturación cuando te suscribes a un plan de pago de NicaSpot.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-2 h-2 rounded-full bg-[#647214] mt-2 flex-shrink-0"></span>
                    <span><strong>Datos del Catálogo:</strong> Información que subes de forma voluntaria sobre tus productos, incluyendo imágenes, descripciones y precios que estarán disponibles públicamente para tus clientes.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-2 h-2 rounded-full bg-[#647214] mt-2 flex-shrink-0"></span>
                    <span><strong>Datos de Uso y Dispositivo:</strong> Dirección IP, tipo de navegador e interacciones con el panel de administración, utilizados con el fin exclusivo de mejorar nuestra herramienta.</span>
                  </li>
                </ul>
              </div>
            </section>

            <section className="grid md:grid-cols-12 gap-8 items-start">
              <div className="md:col-span-4 sticky top-24">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#647214]">settings</span>
                  Uso de la Información
                </h2>
              </div>
              <div className="md:col-span-8 bg-white p-8 border border-gray-200 rounded-xl shadow-sm">
                <p className="text-gray-600 mb-6">
                  La información que recopilamos se utiliza para mantener y mejorar las funcionalidades de NicaSpot. Específicamente, utilizamos tus datos para:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <span className="material-symbols-outlined text-gray-500 mb-2">support_agent</span>
                    <h3 className="font-bold text-gray-900 mb-1">Soporte Técnico</h3>
                    <p className="text-sm text-gray-600">Para responder eficientemente a tus consultas e inquietudes.</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <span className="material-symbols-outlined text-gray-500 mb-2">update</span>
                    <h3 className="font-bold text-gray-900 mb-1">Actualizaciones</h3>
                    <p className="text-sm text-gray-600">Para comunicarte sobre nuevas plantillas, características y notificaciones importantes.</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <span className="material-symbols-outlined text-gray-500 mb-2">public</span>
                    <h3 className="font-bold text-gray-900 mb-1">Visibilidad</h3>
                    <p className="text-sm text-gray-600">Para mostrar públicamente tu catálogo a los clientes que visiten tu enlace.</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <span className="material-symbols-outlined text-gray-500 mb-2">security</span>
                    <h3 className="font-bold text-gray-900 mb-1">Seguridad</h3>
                    <p className="text-sm text-gray-600">Para detectar, prevenir y resolver problemas técnicos o de seguridad en tu cuenta.</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="grid md:grid-cols-12 gap-8 items-start">
              <div className="md:col-span-4 sticky top-24">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#647214]">shield</span>
                  Seguridad y WhatsApp
                </h2>
              </div>
              <div className="md:col-span-8 bg-white p-8 border border-gray-200 rounded-xl shadow-sm">
                <p className="text-gray-600 mb-4">
                  Implementamos medidas de seguridad robustas para proteger tu información. Sin embargo, debes tener en cuenta que NicaSpot facilita la creación de pedidos que son redirigidos a <strong>WhatsApp</strong>.
                </p>
                <p className="text-gray-600">
                  NicaSpot no intercepta, no lee y no guarda los mensajes privados que intercambies con tus clientes en la aplicación de WhatsApp. Toda la comunicación de venta posterior al envío del pedido ocurre fuera de nuestra plataforma, bajo las políticas de privacidad de Meta/WhatsApp.
                </p>
              </div>
            </section>

            <section className="grid md:grid-cols-12 gap-8 items-start">
              <div className="md:col-span-4 sticky top-24">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#647214]">handshake</span>
                  Terceros
                </h2>
              </div>
              <div className="md:col-span-8 bg-white p-8 border border-gray-200 rounded-xl shadow-sm">
                <p className="text-gray-600 mb-4">
                  <strong>Nunca vendemos tus datos personales.</strong> Solo compartimos información con terceros confiables para funciones estrictamente operativas:
                </p>
                <ul className="space-y-4 text-gray-600 mt-6">
                  <li className="pl-4 border-l-2 border-gray-200">
                    <strong>Proveedores de Nube (Cloud):</strong> Para alojar tus catálogos, imágenes y mantener el sitio siempre en línea.
                  </li>
                  <li className="pl-4 border-l-2 border-gray-200">
                    <strong>Pasarelas de Pago:</strong> Para procesar transacciones seguras de suscripciones (nosotros no guardamos los datos de tu tarjeta de crédito).
                  </li>
                </ul>
              </div>
            </section>
          </article>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 mt-auto py-8">
        <div className="max-w-[1440px] mx-auto px-4 text-center">
          <p className="text-gray-500 text-sm">© {new Date().getFullYear()} NicaSpot. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
};

export default PrivacyPolicy;
