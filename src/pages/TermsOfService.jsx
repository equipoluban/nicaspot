import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const TermsOfService = () => {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Términos y Condiciones - NicaSpot";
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
          <header className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900">Términos y Condiciones</h1>
            <p className="text-lg text-gray-600">Última actualización: Agosto 2026</p>
          </header>

          <article className="bg-white border border-gray-200 rounded-xl p-8 md:p-12 space-y-8 shadow-sm">
            <section className="space-y-4" id="acceptance">
              <h2 className="text-2xl font-bold text-[#647214]">1. Aceptación de los Términos</h2>
              <p className="text-gray-600 leading-relaxed">
                Al acceder y utilizar NicaSpot (en adelante, la "Plataforma"), usted acepta estar sujeto a estos Términos y Condiciones. Si no está de acuerdo con alguna parte de los términos, no podrá utilizar nuestro servicio de creación de catálogos.
              </p>
            </section>

            <div className="h-px bg-gray-200 w-full"></div>

            <section className="space-y-4" id="user-accounts">
              <h2 className="text-2xl font-bold text-[#647214]">2. Cuentas y Responsabilidad del Usuario</h2>
              <p className="text-gray-600 leading-relaxed">
                Al crear una cuenta como comercio o emprendedor en NicaSpot, usted garantiza que es mayor de edad en Nicaragua y que la información proporcionada es precisa.
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-600 ml-4">
                <li>Usted es el único responsable del contenido (productos, imágenes, precios) que suba a su catálogo.</li>
                <li>NicaSpot es únicamente una herramienta visual de exposición. No gestionamos inventarios físicos, envíos ni garantías de los productos que usted vende.</li>
                <li>Es su responsabilidad gestionar la seguridad de su contraseña y los accesos a su cuenta.</li>
              </ul>
            </section>

            <div className="h-px bg-gray-200 w-full"></div>

            <section className="space-y-4" id="transactions">
              <h2 className="text-2xl font-bold text-[#647214]">3. Naturaleza de las Transacciones (WhatsApp)</h2>
              <p className="text-gray-600 leading-relaxed">
                NicaSpot facilita que sus clientes armen un pedido y se lo envíen a través de la aplicación WhatsApp. <strong>NicaSpot no es un intermediario financiero</strong>, no procesa los pagos finales de sus clientes ni interviene en la transacción o entrega. El cierre de la venta es una responsabilidad exclusiva entre usted (el comercio) y el cliente final.
              </p>
            </section>

            <div className="h-px bg-gray-200 w-full"></div>

            <section className="space-y-4" id="prohibited-conduct">
              <h2 className="text-2xl font-bold text-[#647214]">4. Conducta Prohibida</h2>
              <p className="text-gray-600 leading-relaxed">
                Usted se compromete a no utilizar NicaSpot para fines ilícitos. Está terminantemente prohibido usar la Plataforma para exponer o vender:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-600 ml-4">
                <li>Artículos ilegales bajo las leyes de la República de Nicaragua.</li>
                <li>Contenido fraudulento, engañoso o que viole derechos de autor (marcas falsificadas).</li>
                <li>Cualquier contenido que promueva el odio, la violencia o el daño a terceros.</li>
              </ul>
              <p className="text-gray-600 mt-2">NicaSpot se reserva el derecho de suspender o eliminar sin previo aviso cualquier cuenta o catálogo que viole estas políticas.</p>
            </section>

            <div className="h-px bg-gray-200 w-full"></div>

            <section className="space-y-4" id="limitation-liability">
              <h2 className="text-2xl font-bold text-[#647214]">5. Limitación de Responsabilidad</h2>
              <p className="text-gray-600 leading-relaxed">
                NicaSpot no será responsable por ningún daño indirecto, incidental o consecuente resultante del uso o incapacidad de uso de nuestro servicio. Tampoco somos responsables por disputas entre el comercio y sus compradores derivadas de las ventas realizadas a través de los catálogos de NicaSpot.
              </p>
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

export default TermsOfService;
