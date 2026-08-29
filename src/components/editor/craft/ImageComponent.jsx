import React from 'react';
import { useNode, useEditor } from '@craftjs/core';
import { ImageInputPicker } from '../../media/ImageInputPicker';
import { SpacingControl } from '../settings/SpacingControl';
import { ShadowControl } from '../settings/ShadowControl';

export const ImageSettings = ({ activeTab }) => {
  const { src, width, height, borderRadius, objectFit, margin, padding, boxShadow, actions: { setProp } } = useNode(node => ({
    src: node.data.props.src,
    width: node.data.props.width,
    height: node.data.props.height,
    borderRadius: node.data.props.borderRadius,
    objectFit: node.data.props.objectFit,
    margin: node.data.props.margin,
    padding: node.data.props.padding,
    boxShadow: node.data.props.boxShadow,
  }));

  if (activeTab === 'content') {
    return (
      <div className="space-y-4">
        <div>
          <ImageInputPicker 
            label="Imagen" 
            value={src || ''} 
            onChange={(url) => setProp(props => props.src = url)} 
            category="general"
            helperText="Puedes subir una imagen nueva en formato optimizado WebP o elegir una que ya hayas subido a tu galería."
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
            <label className="block text-xs font-medium text-gray-700 mb-1">Ancho</label>
            <input 
              type="text" 
              value={width || ''} 
              onChange={(e) => setProp(props => props.width = e.target.value)} 
              className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
              placeholder="ej. 100%"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-700 mb-1">Alto</label>
            <input 
              type="text" 
              value={height || ''} 
              onChange={(e) => setProp(props => props.height = e.target.value)} 
              className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
              placeholder="ej. auto"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Ajuste (Object-fit)</label>
          <select 
            value={objectFit || 'cover'} 
            onChange={(e) => setProp(props => props.objectFit = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border bg-white outline-none focus:border-primary"
          >
            <option value="cover">Cubrir (Cover)</option>
            <option value="contain">Contener (Contain)</option>
            <option value="fill">Rellenar (Fill)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Borde Redondeado</label>
          <input 
            type="text" 
            value={borderRadius || ''} 
            onChange={(e) => setProp(props => props.borderRadius = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="ej. 8px"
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
          label="Margen (Margin)" 
          value={margin} 
          onChange={(val) => setProp(props => props.margin = val)} 
        />
        <SpacingControl 
          label="Espaciado Interno (Padding)" 
          value={padding} 
          onChange={(val) => setProp(props => props.padding = val)} 
        />
      </div>
    );
  }

  return null;
};

export const ImageComponent = ({ src, width, height, borderRadius, objectFit, margin, padding, boxShadow }) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { connectors: { connect, drag }, hasSelectedNode } = useNode((node) => ({
    hasSelectedNode: node.events.selected,
  }));

  const shadowClass = boxShadow && boxShadow.startsWith('shadow') ? boxShadow : '';
  const customShadowStyle = boxShadow && !boxShadow.startsWith('shadow') ? boxShadow : undefined;

  return (
    <div 
      ref={(ref) => connect(drag(ref))}
      style={{ margin, padding, boxShadow: customShadowStyle, width, height }}
      className={`relative flex items-center justify-center transition-all duration-200 group ${shadowClass}`}
    >
      <img 
        src={src} 
        alt="Elemento Visual" 
        style={{ width: '100%', height: '100%', borderRadius, objectFit }} 
        className="block"
      />
      <div 
        className={`absolute inset-0 pointer-events-none transition-all duration-200 ${hasSelectedNode ? 'ring-2 ring-primary ring-inset z-10' : (enabled ? 'group-hover:ring-1 group-hover:ring-primary/50 group-hover:ring-inset' : '')}`}
        style={{ borderRadius }}
      />
    </div>
  );
};

ImageComponent.craft = {
  displayName: 'Imagen',
  props: {
    src: 'https://placehold.co/800x400?text=Sube+una+imagen+desde+las+opciones',
    width: '100%',
    height: 'auto',
    borderRadius: '0px',
    objectFit: 'cover',
    margin: '0px',
    padding: '0px',
    boxShadow: ''
  },
  related: {
    settings: ImageSettings
  }
};
