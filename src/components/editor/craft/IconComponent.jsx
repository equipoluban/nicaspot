import React from 'react';
import { useNode, useEditor } from '@craftjs/core';
import * as FeatherIcons from 'react-icons/fi';
import { SpacingControl } from '../settings/SpacingControl';
import { ColorPickerControl } from '../settings/ColorPickerControl';

// Icon categories with friendly labels and icons
export const ICON_OPTIONS = [
  // Tienda y Compras
  { name: 'FiShoppingCart', label: 'Carrito de Compras', category: 'Tienda' },
  { name: 'FiShoppingBag', label: 'Bolsa de Compras', category: 'Tienda' },
  { name: 'FiTruck', label: 'Envío / Camión', category: 'Tienda' },
  { name: 'FiPackage', label: 'Paquete / Entrega', category: 'Tienda' },
  { name: 'FiCreditCard', label: 'Tarjeta de Crédito', category: 'Tienda' },
  { name: 'FiDollarSign', label: 'Dinero / Moneda', category: 'Tienda' },
  { name: 'FiTag', label: 'Etiqueta / Oferta', category: 'Tienda' },
  { name: 'FiPercent', label: 'Porcentaje / Descuento', category: 'Tienda' },
  { name: 'FiGift', label: 'Regalo / Promoción', category: 'Tienda' },
  
  // Calidad y Confianza
  { name: 'FiShield', label: 'Escudo / Seguridad', category: 'Confianza' },
  { name: 'FiAward', label: 'Premio / Garantía', category: 'Confianza' },
  { name: 'FiCheckCircle', label: 'Verificado / Aprobado', category: 'Confianza' },
  { name: 'FiStar', label: 'Estrella / Calificación', category: 'Confianza' },
  { name: 'FiHeart', label: 'Favorito / Corazón', category: 'Confianza' },
  { name: 'FiZap', label: 'Rápido / Rayo', category: 'Confianza' },
  { name: 'FiLock', label: 'Candado / Privacidad', category: 'Confianza' },
  { name: 'FiClock', label: 'Reloj / 24/7', category: 'Confianza' },
  { name: 'FiThumbsUp', label: 'Me gusta / Recomendado', category: 'Confianza' },

  // Comunicación y Redes
  { name: 'FiPhone', label: 'Teléfono', category: 'Contacto' },
  { name: 'FiMail', label: 'Correo Electrónico', category: 'Contacto' },
  { name: 'FiMessageCircle', label: 'Chat / Mensaje', category: 'Contacto' },
  { name: 'FiMapPin', label: 'Ubicación / Mapa', category: 'Contacto' },
  { name: 'FiGlobe', label: 'Web / Internacional', category: 'Contacto' },
  { name: 'FiInstagram', label: 'Instagram', category: 'Contacto' },
  { name: 'FiFacebook', label: 'Facebook', category: 'Contacto' },
  { name: 'FiTwitter', label: 'Twitter', category: 'Contacto' },
  { name: 'FiYoutube', label: 'YouTube', category: 'Contacto' },

  // Generales / Utilidades
  { name: 'FiUser', label: 'Usuario / Cliente', category: 'General' },
  { name: 'FiSearch', label: 'Búsqueda / Lupa', category: 'General' },
  { name: 'FiTrendingUp', label: 'Tendencia / Crecimiento', category: 'General' },
  { name: 'FiHelpCircle', label: 'Ayuda / Preguntas', category: 'General' },
  { name: 'FiCheck', label: 'Check / Listo', category: 'General' },
  { name: 'FiPlay', label: 'Video / Play', category: 'General' },
  { name: 'FiCamera', label: 'Cámara / Foto', category: 'General' },
  { name: 'FiCompass', label: 'Brújula / Explorar', category: 'General' },
  { name: 'FiSmile', label: 'Satisfacción / Sonrisa', category: 'General' }
];

export const DynamicIcon = ({ name, size = 24, color = 'var(--primary)', className = '' }) => {
  const IconComponent = FeatherIcons[name] || FeatherIcons.FiStar;
  return <IconComponent size={size} color={color} className={className} />;
};

export const IconSettings = ({ activeTab }) => {
  const { 
    icon, size, color, align, bgShape, bgColor, padding, margin, url, htmlId, actions: { setProp } 
  } = useNode(node => ({
    icon: node.data.props.icon,
    size: node.data.props.size,
    color: node.data.props.color,
    align: node.data.props.align,
    bgShape: node.data.props.bgShape,
    bgColor: node.data.props.bgColor,
    padding: node.data.props.padding,
    margin: node.data.props.margin,
    url: node.data.props.url,
    htmlId: node.data.props.htmlId,
  }));

  const [searchTerm, setSearchTerm] = React.useState('');
  const filteredIcons = ICON_OPTIONS.filter(i => 
    i.label.toLowerCase().includes(searchTerm.toLowerCase()) || 
    i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (activeTab === 'content') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-800 mb-1">Seleccionar Ícono</label>
          <input 
            type="text" 
            placeholder="Buscar ícono (ej. envio, estrella, carrito)..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs border-gray-300 rounded p-1.5 border mb-2 outline-none focus:border-primary"
          />
          
          <div className="grid grid-cols-4 gap-2 max-h-56 overflow-y-auto p-1 border border-gray-200 rounded custom-scrollbar bg-gray-50">
            {filteredIcons.map((item) => {
              const IconComp = FeatherIcons[item.name] || FeatherIcons.FiStar;
              const isSelected = icon === item.name;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setProp(props => props.icon = item.name)}
                  title={item.label}
                  className={`p-2.5 flex flex-col items-center justify-center rounded transition border text-center ${
                    isSelected 
                      ? 'bg-primary/10 border-primary text-primary shadow-sm' 
                      : 'bg-white border-gray-200 text-gray-700 hover:border-gray-400'
                  }`}
                >
                  <IconComp size={20} />
                  <span className="text-[9px] mt-1 truncate w-full">{item.label.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Enlace / URL (Opcional)</label>
          <input 
            type="text" 
            value={url || ''} 
            onChange={(e) => setProp(props => props.url = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="https://..."
          />
        </div>
      </div>
    );
  }

  if (activeTab === 'style') {
    return (
      <div className="space-y-4">
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-700 mb-1">Color Ícono</label>
            <ColorPickerControl value={color} onChange={(val) => setProp(props => props.color = val)} defaultHex={'var(--primary)'} />
          </div>
          <div className="w-24">
            <label className="block text-xs font-medium text-gray-700 mb-1">Tamaño</label>
            <select 
              value={size || 36} 
              onChange={(e) => setProp(props => props.size = parseInt(e.target.value))} 
              className="w-full text-xs border-gray-300 rounded p-1.5 border bg-white"
            >
              <option value={20}>Pequeño (20px)</option>
              <option value={28}>Mediano (28px)</option>
              <option value={36}>Normal (36px)</option>
              <option value={48}>Grande (48px)</option>
              <option value={64}>Extra Grande (64px)</option>
              <option value={80}>Gigante (80px)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Alineación</label>
          <div className="grid grid-cols-3 gap-2">
            {['left', 'center', 'right'].map((alignOption) => (
              <button
                key={alignOption}
                type="button"
                onClick={() => setProp(props => props.align = alignOption)}
                className={`py-1 text-xs rounded border capitalize ${
                  (align || 'center') === alignOption 
                    ? 'bg-primary/10 border-primary text-primary font-bold' 
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                {alignOption === 'left' ? 'Izquierda' : alignOption === 'center' ? 'Centro' : 'Derecha'}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-gray-200">
          <label className="block text-xs font-bold text-gray-800 mb-2">Fondo / Forma de Contenedor</label>
          
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Forma</label>
              <select 
                value={bgShape || 'none'} 
                onChange={(e) => setProp(props => props.bgShape = e.target.value)} 
                className="w-full text-xs border-gray-300 rounded p-1.5 border bg-white"
              >
                <option value="none">Sin Fondo</option>
                <option value="circle">Círculo</option>
                <option value="rounded">Cuadrado Redondeado</option>
                <option value="square">Cuadrado</option>
              </select>
            </div>

            {bgShape && bgShape !== 'none' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Color de Fondo</label>
                  <ColorPickerControl value={bgColor} onChange={(val) => setProp(props => props.bgColor = val)} defaultHex={'#eff6ff'} />
                </div>

                <SpacingControl 
                  label="Espacio de Relleno (Padding)" 
                  value={padding} 
                  onChange={(val) => setProp(props => props.padding = val)} 
                />
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'advanced') {
    return (
      <div className="space-y-4">
        <SpacingControl 
          label="Margen Exterior" 
          value={margin} 
          onChange={(val) => setProp(props => props.margin = val)} 
        />
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">ID HTML (Para Enlaces)</label>
          <input 
            type="text" 
            value={htmlId || ''} 
            onChange={(e) => setProp(props => props.htmlId = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="ej. mi-icono"
          />
        </div>
      </div>
    );
  }

  return null;
};

export const IconComponent = ({ 
  icon = 'FiStar', 
  size = 36, 
  color = 'var(--primary)', 
  align = 'center', 
  bgShape = 'none', 
  bgColor = '#eff6ff', 
  padding = '16px', 
  margin = '0px', 
  url = '', 
  htmlId = '' 
}) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { connectors: { connect, drag }, hasSelectedNode, nodeId } = useNode((node) => ({
    hasSelectedNode: node.events.selected,
    nodeId: node.id
  }));

  const getBorderRadius = () => {
    if (bgShape === 'circle') return '9999px';
    if (bgShape === 'rounded') return '16px';
    return '0px';
  };

  const alignStyles = {
    left: 'justify-start',
    center: 'justify-center',
    right: 'justify-end'
  };

  const content = (
    <div 
      style={{
        backgroundColor: bgShape !== 'none' ? bgColor : 'transparent',
        borderRadius: getBorderRadius(),
        padding: bgShape !== 'none' ? padding : '0px',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.2s'
      }}
    >
      <DynamicIcon name={icon} size={size} color={color} />
    </div>
  );

  return (
    <div 
      ref={(ref) => connect(drag(ref))}
      id={htmlId || `icono-${nodeId}`}
      style={{ margin }}
      className={`flex ${alignStyles[align] || 'justify-center'} transition-all duration-200 ${
        hasSelectedNode ? 'ring-2 ring-primary ring-inset relative z-10' : (enabled ? 'hover:ring-1 hover:ring-primary/50 hover:ring-inset' : '')
      }`}
    >
      {url && !enabled ? (
        <a href={url.startsWith('http') ? url : `https://${url}`} target="_blank" rel="noreferrer" className="inline-block cursor-pointer">
          {content}
        </a>
      ) : (
        content
      )}
    </div>
  );
};

IconComponent.craft = {
  displayName: 'Ícono',
  props: {
    icon: 'FiStar',
    size: 36,
    color: 'var(--primary)',
    align: 'center',
    bgShape: 'none',
    bgColor: '#eff6ff',
    padding: '16px',
    margin: '0px 0px 10px 0px',
    url: '',
    htmlId: ''
  },
  related: {
    settings: IconSettings
  }
};
