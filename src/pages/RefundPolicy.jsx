import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const RefundPolicy = () => {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Política de Reembolsos - NicaSpot";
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

      <main className="flex-grow w-full max-w-3xl mx-auto px-4 md:px-10 py-12 md:py-16">
        <div className="mb-12 border-b-2 border-[#647214] pb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Política de Reembolsos</h1>
          <p className="text-lg text-gray-600">Última actualización: Agosto 2026</p>
        </div>

        <div className="bg-white border border-gray-200 p-8 md:p-12 rounded-xl shadow-sm">
          <section className="mb-10">
            <h2 className="text-2xl font-bold text-[#647214] mb-4 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#647214] inline-block rounded-full"></span>
              Elegibilidad para Reembolsos
            </h2>
            <div className="space-y-4 text-gray-600">
              <p>En NicaSpot, nos esforzamos por asegurar que estés totalmente satisfecho con nuestra plataforma de creación de catálogos. Las siguientes políticas aplican para las suscripciones de pago (Planes Profesional o Anual):</p>
              <ul className="list-none space-y-3">
                <li className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-[#647214] mt-1 text-sm">check_circle</span>
                  <span><strong>Garantía de 14 Días:</strong> Eres elegible para un reembolso completo si lo solicitas dentro de los primeros 14 días a partir de la fecha de tu compra o suscripción inicial, siempre y cuando no hayas hecho un uso extensivo de la plataforma (ej. haber recibido pedidos reales en volumen).</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-[#647214] mt-1 text-sm">check_circle</span>
                  <span><strong>Renovaciones Anuales:</strong> Para los planes anuales, puedes solicitar un reembolso dentro de los 7 días posteriores a la fecha de renovación automática.</span>
                </li>
              </ul>
            </div>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-[#647214] mb-4 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#647214] inline-block rounded-full"></span>
              Proceso para Solicitar un Reembolso
            </h2>
            <div className="space-y-4 text-gray-600">
              <p>Para iniciar una solicitud de reembolso, sigue estos pasos:</p>
              <ol className="list-decimal list-inside space-y-3 pl-2">
                <li>Contacta a nuestro equipo de soporte enviando un correo o mensaje a través de nuestros canales oficiales de atención al cliente.</li>
                <li>Incluye la dirección de correo electrónico asociada a tu cuenta de NicaSpot y el nombre de tu negocio.</li>
                <li>Proporciona una breve explicación de por qué solicitas el reembolso (esto nos ayuda a mejorar nuestros servicios).</li>
              </ol>
              <p className="mt-6 p-4 bg-[#f4f7e6] text-gray-700 rounded-lg">
                Por favor, ten en cuenta que una vez procesado por nosotros, el reembolso puede tardar entre 5 y 10 días hábiles en reflejarse en tu cuenta, dependiendo de las políticas de tu banco emisor en Nicaragua o procesador de pagos.
              </p>
            </div>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold text-[#647214] mb-4 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#647214] inline-block rounded-full"></span>
              Excepciones
            </h2>
            <div className="space-y-4 text-gray-600">
              <p>Toma en consideración que las siguientes circunstancias generalmente están exentas de nuestra política de reembolsos estándar:</p>
              <ul className="list-none space-y-3">
                <li className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-red-500 mt-1 text-sm">cancel</span>
                  <span><strong>Cancelación de Cuenta por Violación:</strong> Las cuentas suspendidas o terminadas por violar nuestros Términos y Condiciones (como la venta de productos ilegales) no son elegibles para ningún reembolso.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-red-500 mt-1 text-sm">cancel</span>
                  <span><strong>Meses Parciales (Plan Mensual):</strong> No ofrecemos reembolsos prorrateados si decides cancelar tu suscripción a mitad de un ciclo mensual de facturación. Podrás usar el sistema hasta que termine tu mes pagado.</span>
                </li>
              </ul>
            </div>
          </section>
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

export default RefundPolicy;
