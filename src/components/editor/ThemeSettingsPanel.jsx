import React, { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { FiX, FiCheck, FiSave } from 'react-icons/fi';
import { toast } from 'react-toastify';

export const ThemeSettingsPanel = ({ isOpen, onClose }) => {
  const { theme, applyTheme, saveCurrentTheme } = useTheme();
  const [localTheme, setLocalTheme] = useState(theme);
  const [themeName, setThemeName] = useState('');

  // Update local theme when prop theme changes (from context)
  React.useEffect(() => {
    setLocalTheme(theme);
  }, [theme]);

  if (!isOpen) return null;

  const handleChange = (key, value) => {
    const updated = { ...localTheme, [key]: value };
    setLocalTheme(updated);
    applyTheme(updated); // Apply in real time
  };

  const handleSave = async () => {
    const name = themeName || 'Mi Tema Personalizado';
    const success = await saveCurrentTheme(name);
    if (success) {
      toast.success("Tema guardado globalmente");
      setThemeName('');
    }
  };

  const colors = [
    { key: 'primary', label: 'Color Primario' },
    { key: 'secondary', label: 'Color Secundario' },
    { key: 'accent', label: 'Color de Acento' },
    { key: 'background', label: 'Fondo' },
    { key: 'text', label: 'Texto Principal' },
    { key: 'textMuted', label: 'Texto Secundario' },
  ];

  return (
    <>
      <div 
        className="fixed inset-0 z-[99998] bg-black bg-opacity-20 transition-opacity"
        onClick={onClose}
      />
      <div className="fixed inset-y-0 right-0 w-80 bg-white shadow-2xl z-[99999] flex flex-col transform transition-transform animate-in slide-in-from-right duration-300">
        <div className="p-4 border-b border-gray-200 bg-gray-900 text-white flex justify-between items-center">
          <h2 className="font-bold">Estilos Globales</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-700 rounded transition text-gray-300 hover:text-white">
            <FiX size={20} />
          </button>
        </div>

      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <div className="space-y-6">
          
          {/* Colors section */}
          <div>
            <h3 className="text-sm font-bold text-gray-800 border-b border-gray-200 pb-2 mb-3">Paleta de Colores</h3>
            <div className="space-y-3">
              {colors.map(c => (
                <div key={c.key} className="flex items-center justify-between">
                  <label className="text-xs font-medium text-gray-700">{c.label}</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="color"
                      value={localTheme[c.key]}
                      onChange={(e) => handleChange(c.key, e.target.value)}
                      className="w-6 h-6 p-0 border-0 rounded cursor-pointer"
                    />
                    <span className="text-xs text-gray-500 w-16 uppercase">{localTheme[c.key]}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Typography */}
          <div>
            <h3 className="text-sm font-bold text-gray-800 border-b border-gray-200 pb-2 mb-3">Tipografía Base</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Familia de Fuente</label>
                <select 
                  value={localTheme.fontFamily} 
                  onChange={(e) => handleChange('fontFamily', e.target.value)}
                  className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary bg-white"
                >
                  <option value="Inter, sans-serif">Inter</option>
                  <option value="Roboto, sans-serif">Roboto</option>
                  <option value="Poppins, sans-serif">Poppins</option>
                  <option value="'Playfair Display', serif">Playfair Display</option>
                </select>
              </div>
            </div>
          </div>

          {/* Spacing & Borders */}
          <div>
            <h3 className="text-sm font-bold text-gray-800 border-b border-gray-200 pb-2 mb-3">Espaciado y Bordes</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Radio de Borde Global</label>
                <input 
                  type="text" 
                  value={localTheme.borderRadius} 
                  onChange={(e) => handleChange('borderRadius', e.target.value)}
                  className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
                  placeholder="ej. 8px"
                />
              </div>
            </div>
          </div>

        </div>
      </div>

      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="mb-2">
           <input 
             type="text" 
             value={themeName} 
             onChange={(e) => setThemeName(e.target.value)} 
             placeholder="Nombre del tema..." 
             className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
           />
        </div>
        <button 
          onClick={handleSave}
          className="w-full flex items-center justify-center gap-2 bg-primary text-white font-medium text-sm py-2 px-4 rounded hover:bg-primary/90 transition"
        >
          <FiSave size={16} />
          Guardar Tema
        </button>
        </div>
      </div>
    </>
  );
};
