import React, { useState, useEffect } from 'react';
import { useNode, useEditor } from '@craftjs/core';
import { FiClock } from 'react-icons/fi';
import { SpacingControl } from '../settings/SpacingControl';
import { ColorPickerControl } from '../settings/ColorPickerControl';

export const CountdownSettings = ({ activeTab }) => {
  const { 
    targetDate, 
    title,
    primaryColor, 
    textColor,
    margin, 
    borderRadius,
    actions: { setProp } 
  } = useNode(node => ({
    targetDate: node.data.props.targetDate,
    title: node.data.props.title,
    primaryColor: node.data.props.primaryColor,
    textColor: node.data.props.textColor,
    margin: node.data.props.margin,
    borderRadius: node.data.props.borderRadius,
  }));

  // Handle local datetime string conversion
  const formatDateForInput = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toISOString().slice(0, 16);
    } catch {
      return '';
    }
  };

  if (activeTab === 'content') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Título de la Oferta</label>
          <input 
            type="text" 
            value={title || ''} 
            onChange={(e) => setProp(props => props.title = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Fecha Límite</label>
          <input 
            type="datetime-local" 
            value={formatDateForInput(targetDate)} 
            onChange={(e) => setProp(props => props.targetDate = new Date(e.target.value).toISOString())} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
          />
        </div>
      </div>
    );
  }

  if (activeTab === 'style') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Color Principal (Bloques)</label>
          <ColorPickerControl value={primaryColor} onChange={(val) => setProp(props => props.primaryColor = val)} defaultHex={'var(--error)'} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Color del Texto (Números)</label>
          <ColorPickerControl value={textColor} onChange={(val) => setProp(props => props.textColor = val)} defaultHex={'#ffffff'} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Bordes Redondeados de los Bloques</label>
          <input 
            type="text" 
            value={borderRadius || ''} 
            onChange={(e) => setProp(props => props.borderRadius = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="ej. 8px"
          />
        </div>
      </div>
    );
  }

  if (activeTab === 'advanced') {
    return (
      <div className="space-y-4">
        <SpacingControl 
          label="Margen (Margin)" 
          value={margin} 
          onChange={(val) => setProp(props => props.margin = val)} 
        />
      </div>
    );
  }

  return null;
};

export const CountdownComponent = ({ targetDate, title, primaryColor, textColor, margin, borderRadius }) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { connectors: { connect, drag }, hasSelectedNode } = useNode((node) => ({
    hasSelectedNode: node.events.selected,
  }));

  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = +new Date(targetDate) - +new Date();
      let timeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0 };

      if (difference > 0) {
        timeLeft = {
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        };
      }
      return timeLeft;
    };

    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  const addLeadingZero = (value) => {
    return value < 10 ? `0${value}` : value;
  };

  return (
    <div 
      ref={(ref) => connect(drag(ref))}
      style={{ margin }}
      className={`relative transition-all duration-200 flex flex-col items-center justify-center p-6 bg-white border border-gray-100 shadow-sm rounded-xl ${hasSelectedNode ? 'ring-2 ring-primary ring-inset z-10' : (enabled ? 'hover:ring-1 hover:ring-primary/50' : '')}`}
    >
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ color: primaryColor }}>
        <FiClock /> {title}
      </h3>
      
      <div className="flex flex-wrap justify-center gap-2 md:gap-4 w-full">
        {[
          { label: 'DÍAS', value: timeLeft.days },
          { label: 'HORAS', value: timeLeft.hours },
          { label: 'MINUTOS', value: timeLeft.minutes },
          { label: 'SEGUNDOS', value: timeLeft.seconds }
        ].map((item, index) => (
          <div key={index} className="flex flex-col items-center flex-1 min-w-[60px] max-w-[80px]">
            <div 
              className="w-full aspect-square flex items-center justify-center text-xl md:text-3xl font-bold mb-2 shadow-md"
              style={{ backgroundColor: primaryColor, color: textColor, borderRadius }}
            >
              {addLeadingZero(item.value)}
            </div>
            <span className="text-[9px] md:text-xs font-semibold text-gray-500 tracking-wider">
              {item.label}
            </span>
          </div>
        ))}
      </div>
      
      {/* Overlay in edit mode */}
      <div className="absolute inset-0 z-10"></div>
    </div>
  );
};

CountdownComponent.craft = {
  displayName: 'Contador Regresivo',
  props: {
    title: '¡Oferta Termina Pronto!',
    targetDate: new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
    primaryColor: 'var(--error)',
    textColor: '#ffffff',
    margin: '0 auto 20px auto',
    borderRadius: '12px'
  },
  related: {
    settings: CountdownSettings
  }
};
