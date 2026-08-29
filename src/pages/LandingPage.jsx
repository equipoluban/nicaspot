import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import logo from '../assets/nicaspot.png';
import slider1 from '../assets/slider1.png';
import slider2 from '../assets/slider2.png';

const LandingPage = () => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    document.title = "NicaSpot - Crea catálogos profesionales en minutos";
  }, []);

  // Auto-slide logic
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev === 1 ? 0 : 1));
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const slides = [
    {
      id: 1,
      image: slider1,
      title: "Plantillas Modernas",
      subtitle: "Personaliza tu diseño y refleja tu identidad de marca."
    },
    {
      id: 2,
      image: slider2,
      title: "Diseño Inteligente",
      subtitle: "Catálogos interactivos, responsivos y listos para recibir pedidos."
    }
  ];

  return (
    <div className="bg-[#faf9fb] text-gray-900 min-h-screen flex flex-col font-sans">
      {/* TopAppBar */}
      <header className="bg-white w-full top-0 sticky border-b border-gray-200 z-50">
        <div className="flex justify-between items-center px-4 md:px-10 py-2 max-w-[1440px] mx-auto h-16">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="NicaSpot Logo" className="h-10 w-auto" />
            <span className="text-xl font-bold text-[#647214] hidden sm:block">NicaSpot</span>
          </Link>
          <div className="flex items-center gap-4">
             <Link to="/blog" className="text-gray-600 font-semibold hover:text-[#647214] transition-colors">
                Blog
             </Link>
             <Link to="/login" className="text-gray-600 font-semibold hover:text-[#647214] transition-colors">
                Iniciar Sesión
             </Link>
             <button 
                onClick={() => navigate('/login')}
                className="bg-[#647214] text-white px-5 py-2 rounded-lg font-semibold hover:bg-[#8EA328] transition-colors active:scale-95 duration-100 shadow-sm"
             >
                Empieza Gratis
             </button>
          </div>
        </div>
      </header>

      <main className="flex-grow flex flex-col items-center w-full">
        
        {/* Premium Full-Screen Slider Section */}
        <section className="w-full bg-gray-900 relative h-[500px] md:h-[700px] overflow-hidden group">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
              className="absolute inset-0 w-full h-full"
            >
              <motion.img 
                src={slides[currentSlide].image} 
                alt={slides[currentSlide].title}
                initial={{ scale: 1.1 }}
                animate={{ scale: 1 }}
                transition={{ duration: 7, ease: "easeOut" }}
                className="w-full h-full object-cover opacity-60 mix-blend-overlay"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent flex flex-col justify-center p-8 md:p-20">
                <div className="max-w-[1440px] mx-auto w-full">
                  <motion.div
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.8, ease: "easeOut" }}
                  >
                    <span className="inline-block py-1 px-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[#c5d86d] text-xs font-bold tracking-widest uppercase mb-4 shadow-xl">
                      NicaSpot
                    </span>
                    <h2 className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-white mb-6 drop-shadow-xl tracking-tight leading-tight max-w-3xl">
                      {slides[currentSlide].title}
                    </h2>
                  </motion.div>
                  <motion.p 
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
                    className="text-lg md:text-2xl text-gray-200 max-w-2xl drop-shadow-md font-medium"
                  >
                    {slides[currentSlide].subtitle}
                  </motion.p>
                  
                  <motion.div
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.7, duration: 0.8, ease: "easeOut" }}
                    className="mt-10"
                  >
                    <button onClick={() => navigate('/login')} className="bg-[#c5d86d] text-gray-900 px-8 py-4 rounded-xl font-extrabold text-lg hover:bg-white hover:text-[#647214] transition-all shadow-xl hover:scale-105 active:scale-95 duration-200 flex items-center gap-3">
                      Comenzar Ahora <span className="material-symbols-outlined text-xl">arrow_forward</span>
                    </button>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Arrows (visible on hover) */}
          <button 
            onClick={() => setCurrentSlide(prev => (prev === 0 ? slides.length - 1 : prev - 1))} 
            className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 w-14 h-14 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/30 text-white backdrop-blur-md border border-white/20 transition-all z-20 opacity-0 group-hover:opacity-100 -translate-x-4 group-hover:translate-x-0"
            aria-label="Anterior"
          >
             <span className="material-symbols-outlined text-3xl ml-2">arrow_back_ios</span>
          </button>
          <button 
            onClick={() => setCurrentSlide(prev => (prev === slides.length - 1 ? 0 : prev + 1))} 
            className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 w-14 h-14 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/30 text-white backdrop-blur-md border border-white/20 transition-all z-20 opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0"
            aria-label="Siguiente"
          >
             <span className="material-symbols-outlined text-3xl">arrow_forward_ios</span>
          </button>
          
          {/* Progress Indicators */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-4 z-10">
            {slides.map((_, index) => (
              <div 
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`h-2 rounded-full cursor-pointer transition-all duration-500 relative overflow-hidden ${currentSlide === index ? 'w-16 bg-white/30' : 'w-2 bg-white/50 hover:bg-white/80'}`}
                aria-label={`Go to slide ${index + 1}`}
              >
                {currentSlide === index && (
                  <motion.div 
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 6, ease: "linear" }}
                    className="absolute top-0 left-0 h-full bg-[#c5d86d]"
                  />
                )}
              </div>
            ))}
          </div>
        </section>

        <div className="w-full px-4 md:px-10">
          {/* Hero Section */}
          <section className="w-full max-w-[1440px] mx-auto py-16 flex flex-col items-center text-center gap-8 border-b border-gray-200">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col gap-4 max-w-3xl"
            >
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 tracking-tight leading-tight">
                Crea catálogos profesionales <br className="hidden md:block"/> en minutos.
              </h1>
              <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
                Editor visual intuitivo, sin código y listo para compartir y recibir pedidos por WhatsApp.
              </p>
            </motion.div>
            <motion.button 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              onClick={() => navigate('/login')}
              className="bg-[#647214] text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-[#8EA328] transition-colors active:scale-95 duration-100 w-full max-w-[280px] shadow-lg"
            >
              Empieza Gratis
            </motion.button>
          </section>

          {/* Features Section */}
          <section className="w-full max-w-[1440px] mx-auto py-20 flex flex-col gap-12 border-b border-gray-200">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Todo lo que necesitas</h2>
              <p className="text-gray-600">Herramientas poderosas diseñadas para que vendas más y mejor.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Feature 1 */}
              <div className="flex flex-col items-center text-center gap-4 p-8 bg-white border border-gray-200 rounded-2xl hover:border-[#647214] hover:shadow-lg transition-all group">
                <div className="w-16 h-16 bg-[#f4f7e6] rounded-2xl flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[#647214] text-3xl">edit</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900">Personaliza tu diseño</h3>
                <p className="text-gray-600 leading-relaxed">
                  Elige colores, fuentes y sube tus propias imágenes. Haz que tu catálogo refleje perfectamente la identidad de tu marca.
                </p>
              </div>
              {/* Feature 2 */}
              <div className="flex flex-col items-center text-center gap-4 p-8 bg-white border border-gray-200 rounded-2xl hover:border-[#647214] hover:shadow-lg transition-all group">
                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-blue-600 text-3xl">smartphone</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900">Diseño Responsivo</h3>
                <p className="text-gray-600 leading-relaxed">
                  Tus catálogos se adaptan automáticamente para verse increíbles y funcionar a la perfección en cualquier celular o tablet.
                </p>
              </div>
              {/* Feature 3 */}
              <div className="flex flex-col items-center text-center gap-4 p-8 bg-white border border-gray-200 rounded-2xl hover:border-[#647214] hover:shadow-lg transition-all group">
                <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-amber-600 text-3xl">storefront</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900">Pedidos por WhatsApp</h3>
                <p className="text-gray-600 leading-relaxed">
                  Recibe órdenes detalladas directamente en tu WhatsApp. Simplifica la compra para tus clientes y cierra más ventas.
                </p>
              </div>
            </div>
          </section>

          {/* Pricing Section */}
          <section className="w-full max-w-[1440px] mx-auto py-20 flex flex-col gap-12 border-b border-gray-200" id="pricing">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Planes simples y transparentes</h2>
              <p className="text-gray-600">Comienza gratis hoy mismo o elige un plan para potenciar tu negocio.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto items-center">
              {/* Basic */}
              <div className="flex flex-col p-8 bg-white border border-gray-200 rounded-2xl gap-6 h-full hover:border-gray-300 transition-colors">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Básico</h3>
                  <p className="text-3xl font-bold text-gray-900 mt-2">Gratis</p>
                  <p className="text-gray-500 mt-1">Para empezar a vender</p>
                </div>
                <ul className="flex flex-col gap-4 text-gray-600 mt-4 flex-grow">
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-[#647214] text-xl">check_circle</span> 1 Catálogo activo</li>
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-[#647214] text-xl">check_circle</span> Hasta 10 productos</li>
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-[#647214] text-xl">check_circle</span> Pedidos por WhatsApp</li>
                </ul>
                <button onClick={() => navigate('/login')} className="w-full border-2 border-gray-200 text-gray-700 px-4 py-3 rounded-xl font-bold hover:bg-gray-50 transition-colors mt-auto">
                  Empezar Gratis
                </button>
              </div>
              
              {/* Pro (Highlighted) */}
              <div className="flex flex-col p-8 bg-[#647214] text-white border-2 border-[#8EA328] rounded-2xl gap-6 relative shadow-2xl transform md:-translate-y-4">
                <div className="absolute top-0 right-0 bg-[#8EA328] text-white px-4 py-1.5 rounded-bl-xl font-bold text-xs uppercase tracking-wider">
                    Más Popular
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white/90">Profesional</h3>
                  <div className="flex items-baseline gap-1 mt-2">
                    <p className="text-4xl font-bold text-white">$9.99</p>
                    <span className="text-white/80 font-medium">/mes</span>
                  </div>
                  <p className="text-white/80 mt-1">Para negocios en crecimiento</p>
                </div>
                <ul className="flex flex-col gap-4 text-white mt-4 flex-grow">
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-[#c5d86d] text-xl">check_circle</span> 3 Catálogos activos</li>
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-[#c5d86d] text-xl">check_circle</span> 50 productos por catálogo</li>
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-[#c5d86d] text-xl">check_circle</span> Estadísticas avanzadas</li>
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-[#c5d86d] text-xl">check_circle</span> Plantillas premium</li>
                </ul>
                <button onClick={() => navigate('/login')} className="w-full bg-white text-[#647214] px-4 py-3 rounded-xl font-bold hover:bg-gray-100 transition-colors mt-auto shadow-sm">
                  Elegir Profesional
                </button>
              </div>
              
              {/* Enterprise */}
              <div className="flex flex-col p-8 bg-white border border-gray-200 rounded-2xl gap-6 h-full hover:border-gray-300 transition-colors">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Anual</h3>
                  <div className="flex items-baseline gap-1 mt-2">
                    <p className="text-3xl font-bold text-gray-900">$99.90</p>
                    <span className="text-gray-500 font-medium">/año</span>
                  </div>
                  <p className="text-gray-500 mt-1 flex items-center gap-2">
                    Ahorra un 17% <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full font-bold">PROMO</span>
                  </p>
                </div>
                <ul className="flex flex-col gap-4 text-gray-600 mt-4 flex-grow">
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-[#647214] text-xl">check_circle</span> Todo lo del plan Pro</li>
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-[#647214] text-xl">check_circle</span> Facturación anual simplificada</li>
                  <li className="flex items-center gap-3"><span className="material-symbols-outlined text-[#647214] text-xl">check_circle</span> Soporte prioritario</li>
                </ul>
                <button onClick={() => navigate('/login')} className="w-full border-2 border-gray-200 text-gray-700 px-4 py-3 rounded-xl font-bold hover:bg-gray-50 transition-colors mt-auto">
                  Ver Plan Anual
                </button>
              </div>
            </div>
          </section>

          {/* Final CTA */}
          <section className="w-full max-w-[1440px] mx-auto py-24 flex flex-col items-center text-center gap-8">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">¿Listo para impresionar a tus clientes?</h2>
            <p className="text-lg text-gray-600 max-w-xl">Únete a cientos de emprendedores que ya están vendiendo online con su propio catálogo digital.</p>
            <button onClick={() => navigate('/login')} className="bg-[#647214] text-white px-10 py-4 rounded-xl font-bold text-lg hover:bg-[#8EA328] transition-colors active:scale-95 duration-100 shadow-lg mt-4">
              Crear mi Catálogo
            </button>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="flex flex-col justify-between items-center px-4 md:px-10 py-12 gap-8 max-w-[1440px] mx-auto">
          <div className="flex flex-col items-center gap-4">
            <Link to="/" className="flex items-center gap-2 grayscale hover:grayscale-0 transition-all opacity-80 hover:opacity-100">
                <img src={logo} alt="NicaSpot" className="h-8 w-auto" />
                <span className="font-bold text-gray-800 text-lg">NicaSpot</span>
            </Link>
            <nav className="flex flex-wrap justify-center gap-6 mt-4">
              <a className="text-gray-500 hover:text-[#647214] font-medium transition-colors" href="#pricing">Precios</a>
              <Link to="/privacy" className="text-gray-500 hover:text-[#647214] font-medium transition-colors">Privacidad</Link>
              <Link to="/terms" className="text-gray-500 hover:text-[#647214] font-medium transition-colors">Términos</Link>
              <Link to="/refunds" className="text-gray-500 hover:text-[#647214] font-medium transition-colors">Reembolsos</Link>
            </nav>
          </div>
          <div className="mt-4 border-t border-gray-100 pt-8 w-full text-center">
            <p className="text-gray-400 text-sm">© {new Date().getFullYear()} NicaSpot. Hecho para potenciar tus ventas.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
