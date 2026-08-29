import React from 'react';

const SHADOW_OPTIONS = [
  { value: 'shadow-none', label: 'Ninguna' },
  { value: 'shadow-sm', label: 'Pequeña' },
  { value: 'shadow', label: 'Normal' },
  { value: 'shadow-md', label: 'Mediana' },
  { value: 'shadow-lg', label: 'Grande' },
  { value: 'shadow-xl', label: 'Extra Grande' },
  { value: 'shadow-2xl', label: 'Gigante' },
  { value: 'shadow-inner', label: 'Interior' },
];

export const ShadowControl = ({ value, onChange, label = 'Sombra (Box Shadow)' }) => {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-700 mb-1">{label}</label>
      <select 
        value={value || 'shadow-none'} 
        onChange={(e) => onChange(e.target.value)} 
        className="w-full text-sm border-gray-300 rounded p-1.5 border bg-white outline-none focus:border-primary"
      >
        {SHADOW_OPTIONS.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
};
