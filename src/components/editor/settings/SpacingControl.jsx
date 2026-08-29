import React, { useState, useEffect } from 'react';

/**
 * Parsea un string de CSS shorthand (ej. "10px 20px") a 4 valores independientes.
 */
const parseSpacing = (value) => {
  const parts = (value || '0').trim().split(/\s+/);
  
  if (parts.length === 1) {
    return { top: parts[0], right: parts[0], bottom: parts[0], left: parts[0] };
  } else if (parts.length === 2) {
    return { top: parts[0], right: parts[1], bottom: parts[0], left: parts[1] };
  } else if (parts.length === 3) {
    return { top: parts[0], right: parts[1], bottom: parts[2], left: parts[1] };
  } else if (parts.length >= 4) {
    return { top: parts[0], right: parts[1], bottom: parts[2], left: parts[3] };
  }
  return { top: '0', right: '0', bottom: '0', left: '0' };
};

export const SpacingControl = ({ label, value, onChange }) => {
  const [localVals, setLocalVals] = useState(parseSpacing(value));

  // Sync with external value changes
  useEffect(() => {
    setLocalVals(parseSpacing(value));
  }, [value]);

  const handleChange = (direction, newValue) => {
    const updated = { ...localVals, [direction]: newValue };
    setLocalVals(updated);
    
    // Convert to shorthand
    onChange(`${updated.top || '0'} ${updated.right || '0'} ${updated.bottom || '0'} ${updated.left || '0'}`);
  };

  return (
    <div className="mb-4">
      <h4 className="font-bold text-xs text-gray-800 mb-2">{label}</h4>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[10px] text-gray-500">Arriba</label>
          <input 
            type="text" 
            value={localVals.top} 
            onChange={(e) => handleChange('top', e.target.value)} 
            className="w-full text-xs border-gray-300 rounded p-1 border outline-none focus:border-primary"
            placeholder="ej. 10px"
          />
        </div>
        <div>
          <label className="block text-[10px] text-gray-500">Abajo</label>
          <input 
            type="text" 
            value={localVals.bottom} 
            onChange={(e) => handleChange('bottom', e.target.value)} 
            className="w-full text-xs border-gray-300 rounded p-1 border outline-none focus:border-primary"
            placeholder="ej. 10px"
          />
        </div>
        <div>
          <label className="block text-[10px] text-gray-500">Izquierda</label>
          <input 
            type="text" 
            value={localVals.left} 
            onChange={(e) => handleChange('left', e.target.value)} 
            className="w-full text-xs border-gray-300 rounded p-1 border outline-none focus:border-primary"
            placeholder="ej. 10px"
          />
        </div>
        <div>
          <label className="block text-[10px] text-gray-500">Derecha</label>
          <input 
            type="text" 
            value={localVals.right} 
            onChange={(e) => handleChange('right', e.target.value)} 
            className="w-full text-xs border-gray-300 rounded p-1 border outline-none focus:border-primary"
            placeholder="ej. 10px"
          />
        </div>
      </div>
    </div>
  );
};
