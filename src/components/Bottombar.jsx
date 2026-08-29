import React from "react";
import { NavLink } from "react-router-dom";
import {
  AiFillAppstore,
  AiOutlineAim,
  AiOutlineUsergroupAdd,
  AiFillFund,
} from "react-icons/ai";
import { useAuth } from "../context/AuthContext";

const Bottombar = () => {
  const { user } = useAuth();

  // No renderizar si no hay usuario (doble verificación por seguridad)
  if (!user) return null;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-gradient-to-br from-[#03103E] to-[#111126] shadow-lg z-40 border-t border-gray-700">
      {/* Efectos de fondo */}
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-gray-900 via-gray-800 to-transparent opacity-20" />
      <div
        className="absolute top-0 left-0 w-full h-full bg-no-repeat bg-center bg-cover opacity-10"
        style={{ backgroundImage: "url(/images/sidebar-pattern.png)" }}
      />

      <div className="relative z-10 flex justify-around items-center h-16">
        <NavLink
          to="/catalogs"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center p-2 rounded-md transition-all ${
              isActive
                ? "bg-gradient-to-r from-[#C1FF72] to-[#1AD211] shadow-lg text-white"
                : "text-gray-300 hover:bg-gray-800 hover:bg-opacity-50"
            }`
          }
        >
          <AiFillAppstore size={20} />
          <span className="text-xs mt-1">Catálogos</span>
        </NavLink>

        <NavLink
          to="/palettes"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center p-2 rounded-md transition-all ${
              isActive
                ? "bg-gradient-to-r from-[#C1FF72] to-[#1AD211] shadow-lg text-white"
                : "text-gray-300 hover:bg-gray-800 hover:bg-opacity-50"
            }`
          }
        >
          <AiOutlineAim size={20} />
          <span className="text-xs mt-1">Paletas</span>
        </NavLink>

        <NavLink
          to="/catalog-stats"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center p-2 rounded-md transition-all ${
              isActive
                ? "bg-gradient-to-r from-[#C1FF72] to-[#1AD211] shadow-lg text-white"
                : "text-gray-300 hover:bg-gray-800 hover:bg-opacity-50"
            }`
          }
        >
          <AiFillFund size={20} />
          <span className="text-xs mt-1">Métricas</span>
        </NavLink>
        {
          user.role === "admin" && 
          <NavLink
            to="/users"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center p-2 rounded-md transition-all ${
                isActive
                  ? "bg-gradient-to-r from-[#C1FF72] to-[#1AD211] shadow-lg text-white"
                  : "text-gray-300 hover:bg-gray-800 hover:bg-opacity-50"
              }`
            }
          >
            <AiOutlineUsergroupAdd size={20} />
            <span className="text-xs mt-1">Usuarios</span>
          </NavLink>
        }
      </div>
    </div>
  );
};

export default Bottombar;
