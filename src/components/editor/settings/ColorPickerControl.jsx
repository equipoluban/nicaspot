import React, { useState, useEffect } from 'react';

const globalColors = [
  { name: 'Primario', varName: 'var(--primary)', colorVar: '--primary' },
  { name: 'Secundario', varName: 'var(--secondary)', colorVar: '--secondary' },
  { name: 'Acento', varName: 'var(--accent)', colorVar: '--accent' },
  { name: 'Fondo', varName: 'var(--background)', colorVar: '--background' },
  { name: 'Texto', varName: 'var(--text)', colorVar: '--text' },
];

export const ColorPickerControl = ({ label, value, onChange, defaultHex = '#000000' }) => {
  const [hexValue, setHexValue] = useState(defaultHex);

  useEffect(() => {
    if (!value) {
      setHexValue(defaultHex);
      return;
    }
    if (value.startsWith('var(')) {
      const varName = value.replace('var(', '').replace(')', '');
      // Try to get computed color to show in the color input
      const computed = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
      if (computed && computed.startsWith('#')) {
         setHexValue(computed);
      }
    } else {
      setHexValue(value);
    }
  }, [value, defaultHex]);

  const handleGlobalSelect = (varName) => {
    onChange(varName);
  };

  const handleHexChange = (e) => {
    const val = e.target.value;
    setHexValue(val);
    onChange(val);
  };

  return (
    <div className="flex-1 w-full">
      {label && <label className="block text-xs font-medium text-gray-700 mb-1">{label}</label>}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <input 
            type="color" 
            value={hexValue} 
            onChange={handleHexChange} 
            className="h-8 w-8 rounded border p-0 cursor-pointer flex-shrink-0"
          />
          <input 
            type="text" 
            value={value || ''} 
            onChange={(e) => onChange(e.target.value)} 
            className="flex-1 text-xs border-gray-300 rounded p-1.5 border outline-none focus:border-primary w-full"
            placeholder={defaultHex}
          />
        </div>
        <div className="flex items-center gap-1 bg-gray-50 p-1 rounded border border-gray-100 shrink-0 w-full justify-center">
          <span className="text-[9px] text-gray-500 uppercase font-bold shrink-0">TEMA:</span>
          <div className="flex items-center justify-between gap-1">
            {globalColors.map(c => (
              <button
                key={c.varName}
                type="button"
                title={c.name}
                onClick={() => handleGlobalSelect(c.varName)}
                className={`w-3.5 h-3.5 rounded-full border border-gray-300 cursor-pointer hover:scale-110 transition-transform shrink-0 ${value === c.varName ? 'ring-2 ring-primary ring-offset-1' : ''}`}
                style={{ backgroundColor: c.varName }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
