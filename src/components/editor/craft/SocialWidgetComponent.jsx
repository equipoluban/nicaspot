import React from 'react';
import { useNode, useEditor } from '@craftjs/core';
import { useDevice } from '../../../context/DeviceContext';
import { getResponsiveValue, setResponsiveProp } from '../../../utils/responsiveProps';
import { SpacingControl } from '../settings/SpacingControl';
import { ColorPickerControl } from '../settings/ColorPickerControl';
import { FaFacebookF, FaInstagram, FaTwitter, FaYoutube, FaLinkedinIn, FaWhatsapp, FaTiktok } from 'react-icons/fa';

const SOCIAL_NETWORKS = [
  { id: 'facebook', label: 'Facebook', defaultIcon: FaFacebookF },
  { id: 'instagram', label: 'Instagram', defaultIcon: FaInstagram },
  { id: 'whatsapp', label: 'WhatsApp', defaultIcon: FaWhatsapp },
  { id: 'tiktok', label: 'TikTok', defaultIcon: FaTiktok },
  { id: 'twitter', label: 'Twitter / X', defaultIcon: FaTwitter },
  { id: 'youtube', label: 'YouTube', defaultIcon: FaYoutube },
  { id: 'linkedin', label: 'LinkedIn', defaultIcon: FaLinkedinIn }
];

export const SocialWidgetSettings = ({ activeTab }) => {
  const { 
    networks, iconSize, gap, alignment, iconColor, backgroundColor, borderRadius, margin, padding, actions: { setProp } 
  } = useNode(node => ({
    networks: node.data.props.networks,
    iconSize: node.data.props.iconSize,
    gap: node.data.props.gap,
    alignment: node.data.props.alignment,
    iconColor: node.data.props.iconColor,
    backgroundColor: node.data.props.backgroundColor,
    borderRadius: node.data.props.borderRadius,
    margin: node.data.props.margin,
    padding: node.data.props.padding
  }));

  const device = useDevice();
  const currentMargin = getResponsiveValue(margin, device) || '10px 0px';
  const currentPadding = getResponsiveValue(padding, device) || '10px';
  const currentAlignment = getResponsiveValue(alignment, device) || 'center';

  const safeNetworks = Array.isArray(networks) ? networks : [];

  const toggleNetwork = (id) => {
    setProp(props => {
      if (!Array.isArray(props.networks)) props.networks = [];
      const exists = props.networks.find(n => n.id === id);
      if (exists) {
        props.networks = props.networks.filter(n => n.id !== id);
      } else {
        props.networks.push({ id, url: '' });
      }
    });
  };

  const updateNetworkUrl = (id, url) => {
    setProp(props => {
      if (!Array.isArray(props.networks)) return;
      const net = props.networks.find(n => n.id === id);
      if (net) {
        net.url = url;
      }
    });
  };

  if (activeTab === 'content') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-2">Redes Sociales Activas</label>
          <div className="space-y-3">
            {SOCIAL_NETWORKS.map(net => {
              const isActive = safeNetworks.find(n => n && n.id === net.id);
              return (
                <div key={net.id} className="border border-gray-200 rounded p-2 bg-gray-50">
                  <div className="flex items-center gap-2 mb-2">
                    <input 
                      type="checkbox" 
                      id={`social-${net.id}`}
                      checked={!!isActive}
                      onChange={() => toggleNetwork(net.id)}
                      className="rounded text-primary focus:ring-primary"
                    />
                    <label htmlFor={`social-${net.id}`} className="text-xs font-bold text-gray-700 cursor-pointer flex items-center gap-2">
                      <net.defaultIcon size={14} /> {net.label}
                    </label>
                  </div>
                  {isActive && (
                    <input 
                      type="text" 
                      value={isActive.url}
                      onChange={(e) => updateNetworkUrl(net.id, e.target.value)}
                      placeholder={`URL de ${net.label} (ej. https://...)`}
                      className="w-full text-xs border-gray-300 rounded p-1.5 border outline-none focus:border-primary bg-white"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'style') {
    return (
      <div className="space-y-4">
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-700 mb-1">Color del Ícono</label>
            <ColorPickerControl value={iconColor} onChange={(val) => setProp(props => props.iconColor = val)} defaultHex={'#ffffff'} />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-700 mb-1">Fondo del Ícono</label>
            <ColorPickerControl value={backgroundColor} onChange={(val) => setProp(props => props.backgroundColor = val)} defaultHex={'#3b82f6'} />
          </div>
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-700 mb-1">Tamaño de Ícono</label>
            <input 
              type="text" 
              value={iconSize} 
              onChange={(e) => setProp(props => props.iconSize = e.target.value)} 
              className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
              placeholder="ej. 24px"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-700 mb-1">Espaciado (Gap)</label>
            <input 
              type="text" 
              value={gap} 
              onChange={(e) => setProp(props => props.gap = e.target.value)} 
              className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
              placeholder="ej. 16px"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Borde Redondeado</label>
          <input 
            type="text" 
            value={borderRadius} 
            onChange={(e) => setProp(props => props.borderRadius = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="ej. 50% para círculos"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Alineación Horizontal</label>
          <div className="flex rounded-md overflow-hidden border border-gray-300">
            {['left', 'center', 'right'].map((align) => (
              <button
                key={align}
                type="button"
                onClick={() => setResponsiveProp(setProp, 'alignment', device, align)}
                className={`flex-1 py-1.5 text-xs font-medium uppercase ${
                  currentAlignment === align 
                    ? 'bg-gray-200 text-gray-900 border-b-2 border-primary' 
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                {align}
              </button>
            ))}
          </div>
        </div>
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
          label="Relleno del Fondo (Padding)" 
          value={currentPadding} 
          onChange={(val) => setResponsiveProp(setProp, 'padding', device, val)} 
        />
      </div>
    );
  }

  return null;
};

export const SocialWidgetComponent = ({ 
  networks = [{ id: 'facebook', url: '#' }, { id: 'instagram', url: '#' }], 
  iconSize = '20px', 
  gap = '16px', 
  alignment = 'center', 
  iconColor = '#ffffff', 
  backgroundColor = 'var(--primary)', 
  borderRadius = '50%', 
  margin = '10px 0px', 
  padding = '10px' 
}) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { connectors: { connect, drag }, hasSelectedNode } = useNode((node) => ({
    hasSelectedNode: node.events.selected,
  }));
  const device = useDevice();

  const currentMargin = getResponsiveValue(margin, device);
  const currentPadding = getResponsiveValue(padding, device);
  const currentAlignment = getResponsiveValue(alignment, device);

  const containerStyle = {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: gap,
    justifyContent: currentAlignment === 'left' ? 'flex-start' : currentAlignment === 'right' ? 'flex-end' : 'center',
    margin: currentMargin,
    width: '100%',
  };

  const itemStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: `calc(${iconSize} + ${currentPadding} * 2)`,
    height: `calc(${iconSize} + ${currentPadding} * 2)`,
    backgroundColor: backgroundColor === 'transparent' ? 'transparent' : backgroundColor,
    borderRadius: borderRadius,
    color: iconColor,
    textDecoration: 'none',
    transition: 'opacity 0.2s',
  };

  const safeNetworks = Array.isArray(networks) ? networks : [];

  return (
    <div
      ref={ref => connect(drag(ref))}
      className={`relative ${hasSelectedNode ? 'ring-2 ring-primary ring-inset' : ''}`}
      style={containerStyle}
    >
      {safeNetworks.map((net, index) => {
        if (!net || !net.id) return null;
        const netDef = SOCIAL_NETWORKS.find(n => n.id === net.id);
        if (!netDef) return null;
        const IconComponent = netDef.defaultIcon;
        return (
          <a 
            key={`${net.id}-${index}`} 
            href={enabled ? undefined : (net.url || '#')} 
            target={enabled ? undefined : "_blank"}
            rel="noopener noreferrer"
            style={itemStyle}
            onClick={(e) => { if (enabled) e.preventDefault(); }}
            className="hover:opacity-80"
          >
            <IconComponent style={{ fontSize: iconSize }} />
          </a>
        );
      })}
      {safeNetworks.length === 0 && (
        <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center text-gray-400 w-full text-sm">
          Añade redes sociales en la configuración
        </div>
      )}
    </div>
  );
};

SocialWidgetComponent.craft = {
  displayName: 'Redes Sociales',
  props: {
    networks: [
      { id: 'facebook', url: '#' },
      { id: 'instagram', url: '#' },
      { id: 'whatsapp', url: '#' }
    ],
    iconSize: '20px',
    gap: '16px',
    alignment: 'center',
    iconColor: '#ffffff',
    backgroundColor: '#3b82f6',
    borderRadius: '50%',
    margin: '10px 0px',
    padding: '10px'
  },
  related: {
    settings: SocialWidgetSettings,
  },
};
