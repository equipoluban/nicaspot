import React from 'react';
import { useNode, useEditor } from '@craftjs/core';
import * as FeatherIcons from 'react-icons/fi';
import { useDevice } from '../../../context/DeviceContext';
import { getResponsiveValue, setResponsiveProp } from '../../../utils/responsiveProps';
import { SpacingControl } from '../settings/SpacingControl';
import { ShadowControl } from '../settings/ShadowControl';
import { ColorPickerControl } from '../settings/ColorPickerControl';

const BUTTON_ICONS = [
  { value: 'none', label: 'Sin ícono' },
  { value: 'FiShoppingCart', label: 'Carrito de Compras' },
  { value: 'FiShoppingBag', label: 'Bolsa de Compras' },
  { value: 'FiArrowRight', label: 'Flecha Derecha' },
  { value: 'FiCheck', label: 'Check / Verificado' },
  { value: 'FiHeart', label: 'Corazón / Favorito' },
  { value: 'FiStar', label: 'Estrella' },
  { value: 'FiPhone', label: 'Teléfono' },
  { value: 'FiMail', label: 'Correo' },
  { value: 'FiDownload', label: 'Descargar' },
  { value: 'FiExternalLink', label: 'Enlace Externo' },
  { value: 'FiEye', label: 'Ojo / Ver' },
  { value: 'FiZap', label: 'Rayo / Oferta' }
];

export const ButtonSettings = ({ activeTab }) => {
  const { 
    text, url, icon, iconPosition, backgroundColor, color, padding, borderRadius, margin, width, boxShadow, htmlId, actions: { setProp } 
  } = useNode(node => ({
    text: node.data.props.text,
    url: node.data.props.url,
    icon: node.data.props.icon,
    iconPosition: node.data.props.iconPosition,
    backgroundColor: node.data.props.backgroundColor,
    color: node.data.props.color,
    padding: node.data.props.padding,
    borderRadius: node.data.props.borderRadius,
    margin: node.data.props.margin,
    width: node.data.props.width,
    boxShadow: node.data.props.boxShadow,
    htmlId: node.data.props.htmlId,
  }));

  const device = useDevice();
  const currentPadding = getResponsiveValue(padding, device) || '12px 24px';
  const currentBorderRadius = getResponsiveValue(borderRadius, device) || '6px';
  const currentMargin = getResponsiveValue(margin, device) || '0px';
  const currentWidth = getResponsiveValue(width, device) || 'auto';

  if (activeTab === 'content') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Texto del Botón</label>
          <input 
            type="text" 
            value={text || ''} 
            onChange={(e) => setProp(props => props.text = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Ícono</label>
          <select 
            value={icon || 'none'} 
            onChange={(e) => setProp(props => props.icon = e.target.value)} 
            className="w-full text-xs border-gray-300 rounded p-1.5 border bg-white outline-none focus:border-primary"
          >
            {BUTTON_ICONS.map(i => (
              <option key={i.value} value={i.value}>{i.label}</option>
            ))}
          </select>
        </div>
        {icon && icon !== 'none' && (
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Posición del Ícono</label>
            <div className="grid grid-cols-2 gap-2">
              <button 
                type="button" 
                onClick={() => setProp(props => props.iconPosition = 'left')}
                className={`py-1 text-xs rounded border ${iconPosition !== 'right' ? 'bg-primary/10 border-primary text-primary font-bold' : 'border-gray-200'}`}
              >
                Izquierda
              </button>
              <button 
                type="button" 
                onClick={() => setProp(props => props.iconPosition = 'right')}
                className={`py-1 text-xs rounded border ${iconPosition === 'right' ? 'bg-primary/10 border-primary text-primary font-bold' : 'border-gray-200'}`}
              >
                Derecha
              </button>
            </div>
          </div>
        )}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">URL o Sección (#id)</label>
          <input 
            type="text" 
            value={url || ''} 
            onChange={(e) => setProp(props => props.url = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="https://... o #seccion"
          />
        </div>
      </div>
    );
  }

  if (activeTab === 'style') {
    return (
      <div className="space-y-4">
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-700 mb-1">Fondo</label>
            <ColorPickerControl value={backgroundColor} onChange={(val) => setProp(props => props.backgroundColor = val)} defaultHex={'var(--primary)'} />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-700 mb-1">Texto</label>
            <ColorPickerControl value={color} onChange={(val) => setProp(props => props.color = val)} defaultHex={'#ffffff'} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Borde Redondeado</label>
          <input 
            type="text" 
            value={currentBorderRadius} 
            onChange={(e) => setResponsiveProp(setProp, 'borderRadius', device, e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="ej. 6px o 50px"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Ancho</label>
          <input 
            type="text" 
            value={currentWidth} 
            onChange={(e) => setResponsiveProp(setProp, 'width', device, e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="ej. auto, 100%, 200px"
          />
        </div>
        <ShadowControl 
          label="Sombra (Box Shadow)" 
          value={boxShadow} 
          onChange={(val) => setProp(props => props.boxShadow = val)} 
        />
      </div>
    );
  }

  if (activeTab === 'advanced') {
    return (
      <div className="space-y-4">
        <SpacingControl 
          label="Margen Exterior (Margin)" 
          value={currentMargin} 
          onChange={(val) => setResponsiveProp(setProp, 'margin', device, val)} 
        />
        <SpacingControl 
          label="Espaciado Interno (Padding)" 
          value={currentPadding} 
          onChange={(val) => setResponsiveProp(setProp, 'padding', device, val)} 
        />
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">ID HTML</label>
          <input 
            type="text" 
            value={htmlId || ''} 
            onChange={(e) => setProp(props => props.htmlId = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="ej. boton-comprar"
          />
        </div>
      </div>
    );
  }

  return null;
};

export const ButtonComponent = ({ 
  text = 'Haz clic aquí', 
  url = '', 
  icon = 'none', 
  iconPosition = 'left', 
  backgroundColor = 'var(--primary)', 
  color = '#ffffff', 
  padding = '12px 24px', 
  borderRadius = '6px', 
  margin = '0px', 
  width = 'auto', 
  boxShadow = '',
  htmlId = '' 
}) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { connectors: { connect, drag }, hasSelectedNode, nodeId } = useNode((node) => ({
    hasSelectedNode: node.events.selected,
    nodeId: node.id
  }));
  const device = useDevice();

  // Resolver valores responsive
  const resolvedPadding = getResponsiveValue(padding, device);
  const resolvedBorderRadius = getResponsiveValue(borderRadius, device);
  const resolvedMargin = getResponsiveValue(margin, device);
  const resolvedWidth = getResponsiveValue(width, device);

  const IconComp = (icon && icon !== 'none' && FeatherIcons[icon]) ? FeatherIcons[icon] : null;

  const handleClick = (e) => {
    if (enabled) {
      e.preventDefault();
      return;
    }
    if (url && url.startsWith('#')) {
      e.preventDefault();
      const targetId = url.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  let formattedUrl = url || '#';
  if (!enabled && url && !url.startsWith('#') && !url.startsWith('http')) {
    formattedUrl = `https://${url}`;
  }

  const shadowClass = boxShadow && boxShadow.startsWith('shadow') ? boxShadow : '';
  const customShadowStyle = boxShadow && !boxShadow.startsWith('shadow') ? boxShadow : undefined;

  return (
    <div 
      ref={(ref) => connect(drag(ref))}
      id={htmlId || `btn-${nodeId}`}
      style={{ margin: resolvedMargin }}
      className={`${hasSelectedNode ? 'ring-2 ring-primary ring-inset shadow-lg relative z-10' : (enabled ? 'hover:ring-1 hover:ring-primary/50 hover:ring-inset' : '')} ${resolvedWidth === '100%' ? 'block' : 'inline-block'}`}
    >
      <a 
        href={formattedUrl} 
        onClick={handleClick}
        target={!enabled && url && !url.startsWith('#') ? '_blank' : '_self'}
        rel="noreferrer"
        style={{ 
          backgroundColor, 
          color, 
          padding: resolvedPadding, 
          borderRadius: resolvedBorderRadius, 
          width: resolvedWidth === 'auto' ? undefined : resolvedWidth,
          boxShadow: customShadowStyle
        }}
        className={`inline-flex items-center justify-center gap-2 text-center cursor-pointer transition-all duration-200 font-medium decoration-none hover:opacity-90 active:scale-95 ${shadowClass || 'shadow-sm'}`}
      >
        {IconComp && iconPosition === 'left' && <IconComp size={18} />}
        <span>{text}</span>
        {IconComp && iconPosition === 'right' && <IconComp size={18} />}
      </a>
    </div>
  );
};

ButtonComponent.craft = {
  displayName: 'Botón',
  props: {
    text: 'Haz clic aquí',
    url: '',
    icon: 'none',
    iconPosition: 'left',
    backgroundColor: 'var(--primary)',
    color: '#ffffff',
    padding: { desktop: '12px 24px', tablet: '12px 24px', mobile: '10px 20px' },
    borderRadius: { desktop: '6px', tablet: '6px', mobile: '6px' },
    margin: { desktop: '0px', tablet: '0px', mobile: '0px' },
    width: { desktop: 'auto', tablet: 'auto', mobile: 'auto' },
    boxShadow: '',
    htmlId: ''
  },
  related: {
    settings: ButtonSettings
  }
};
