import React from "react";
import { FaFacebook, FaInstagram, FaTwitter, FaLinkedin } from "react-icons/fa";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0E1531] text-white py-4">
      <div className="container mx-auto px-2">
        <div className="flex flex-col md:flex-row justify-between items-center">
          {/* Logo y derechos */}

          {/* Enlaces útiles */}
          {/* <div className="mb-4 md:mb-0">
            <ul className="flex flex-wrap justify-center gap-4 md:gap-6">
              <li><a href="/terminos" className="hover:text-blue-300 transition-colors">Términos y condiciones</a></li>
              <li><a href="/privacidad" className="hover:text-blue-300 transition-colors">Política de privacidad</a></li>
              <li><a href="/contacto" className="hover:text-blue-300 transition-colors">Contacto</a></li>
              <li><a href="/acerca" className="hover:text-blue-300 transition-colors">Acerca de</a></li>
            </ul>
          </div> */}

          {/* Redes sociales */}
          {/* <div className="flex justify-center space-x-4">
            <a href="https://facebook.com/nicaspot" target="_blank" rel="noopener noreferrer" className="hover:text-blue-400 transition-colors">
              <FaFacebook size={20} />
            </a>
            <a href="https://instagram.com/nicaspot" target="_blank" rel="noopener noreferrer" className="hover:text-pink-400 transition-colors">
              <FaInstagram size={20} />
            </a>
            <a href="https://twitter.com/nicaspot" target="_blank" rel="noopener noreferrer" className="hover:text-blue-300 transition-colors">
              <FaTwitter size={20} />
            </a>
            <a href="https://linkedin.com/company/nicaspot" target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 transition-colors">
              <FaLinkedin size={20} />
            </a>
          </div> */}
        </div>

        {/* Mensaje adicional */}
        <div className="mt-2 text-center ">
          <div className="mb-4 md:mb-0 text-center">
            <h2 className="text-xl font-bold">Nica Spot</h2>
            <p className="text-gray-400 text-sm mt-1">
              © {currentYear} Nica Spot. Todos los derechos reservados.
            </p>
          </div>
          <p className="text-gray-400 text-xs">Dedicados a promover los negocios locales de Nicaragua.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
