import React from 'react';
import { useNode, useEditor } from '@craftjs/core';
import { FiMapPin } from 'react-icons/fi';
import { SpacingControl } from '../settings/SpacingControl';

export const MapSettings = ({ activeTab }) => {
  const { address, zoom, width, height, margin, borderRadius, filter, actions: { setProp } } = useNode(node => ({
    address: node.data.props.address,
    zoom: node.data.props.zoom,
    width: node.data.props.width,
    height: node.data.props.height,
    margin: node.data.props.margin,
    borderRadius: node.data.props.borderRadius,
    filter: node.data.props.filter,
  }));

  if (activeTab === 'content') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Dirección (Ubicación)</label>
          <input 
            type="text" 
            value={address || ''} 
            onChange={(e) => setProp(props => props.address = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="ej. Eiffel Tower, Paris"
          />
        </div>
        
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Zoom ({zoom})</label>
          <input 
            type="range" 
            min="1" max="20"
            value={zoom || 14} 
            onChange={(e) => setProp(props => props.zoom = parseInt(e.target.value))} 
            className="w-full"
          />
        </div>
      </div>
    );
  }

  if (activeTab === 'style') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Alto (Height)</label>
          <input 
            type="text" 
            value={height || ''} 
            onChange={(e) => setProp(props => props.height = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="ej. 300px"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Bordes Redondeados</label>
          <input 
            type="text" 
            value={borderRadius || ''} 
            onChange={(e) => setProp(props => props.borderRadius = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="ej. 8px"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Filtro de Color (CSS)</label>
          <select
            value={filter || 'none'}
            onChange={(e) => setProp(props => props.filter = e.target.value)}
            className="w-full text-sm border-gray-300 rounded p-1.5 border bg-white outline-none focus:border-primary"
          >
            <option value="none">Normal</option>
            <option value="grayscale(100%)">Escala de Grises</option>
            <option value="invert(90%) hue-rotate(180deg)">Modo Oscuro</option>
            <option value="sepia(80%)">Sepia</option>
          </select>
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

export const MapComponent = ({ address, zoom, width, height, margin, borderRadius, filter }) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { connectors: { connect, drag }, hasSelectedNode } = useNode((node) => ({
    hasSelectedNode: node.events.selected,
  }));

  // Create embed URL
  const encodedAddress = encodeURIComponent(address || 'Managua, Nicaragua');
  const mapUrl = `https://maps.google.com/maps?q=${encodedAddress}&t=m&z=${zoom}&output=embed&iwloc=near`;

  return (
    <div 
      ref={(ref) => connect(drag(ref))}
      style={{ margin, width, borderRadius, overflow: 'hidden' }}
      className={`relative transition-all duration-200 flex justify-center bg-gray-100 ${hasSelectedNode ? 'ring-2 ring-primary ring-inset z-10' : (enabled ? 'hover:ring-1 hover:ring-primary/50' : '')}`}
    >
      {address ? (
        <iframe 
          src={mapUrl}
          style={{ width: '100%', height, border: 0, filter }}
          allowFullScreen=""
          loading="lazy"
          className="pointer-events-none" // Prevents iframe from capturing drag events during edit mode
        />
      ) : (
        <div style={{ width: '100%', height }} className="bg-gray-100 flex flex-col items-center justify-center text-gray-400">
          <FiMapPin size={48} className="mb-2 text-gray-300" />
          <p className="text-sm">Configura la Dirección del Mapa</p>
        </div>
      )}
      
      {/* Overlay to allow dragging and clicking on the iframe area */}
      <div className="absolute inset-0 z-10"></div>
    </div>
  );
};

MapComponent.craft = {
  displayName: 'Mapa',
  props: {
    address: 'Managua, Nicaragua',
    zoom: 14,
    width: '100%',
    height: '300px',
    margin: '0 0 20px 0',
    borderRadius: '8px',
    filter: 'none'
  },
  related: {
    settings: MapSettings
  }
};
