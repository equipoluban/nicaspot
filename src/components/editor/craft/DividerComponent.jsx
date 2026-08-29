import React from 'react';
import { useNode, useEditor } from '@craftjs/core';
import { SpacingControl } from '../settings/SpacingControl';
import { ColorPickerControl } from '../settings/ColorPickerControl';

export const DividerSettings = ({ activeTab }) => {
  const { color, height, style, margin, actions: { setProp } } = useNode(node => ({
    color: node.data.props.color,
    height: node.data.props.height,
    style: node.data.props.style,
    margin: node.data.props.margin,
  }));

  if (activeTab === 'style') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Color de Línea</label>
          <ColorPickerControl value={color} onChange={(val) => setProp(props => props.color = val)} defaultHex={'var(--border)'} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Grosor (px)</label>
          <input 
            type="number" 
            value={parseInt(height) || 1} 
            onChange={(e) => setProp(props => props.height = `${e.target.value}px`)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            min="1"
            max="20"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Estilo</label>
          <select 
            value={style || 'solid'} 
            onChange={(e) => setProp(props => props.style = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border bg-white outline-none focus:border-primary"
          >
            <option value="solid">Sólida (Solid)</option>
            <option value="dashed">Discontinua (Dashed)</option>
            <option value="dotted">Punteada (Dotted)</option>
            <option value="double">Doble (Double)</option>
          </select>
        </div>
      </div>
    );
  }

  if (activeTab === 'advanced') {
    return (
      <div className="space-y-4">
        <SpacingControl 
          label="Margen Vertical (Margin)" 
          value={margin} 
          onChange={(val) => setProp(props => props.margin = val)} 
        />
      </div>
    );
  }

  return (
    <div className="text-xs text-gray-500">Configura el estilo y margen en sus respectivas pestañas.</div>
  );
};

export const DividerComponent = ({ color, height, style, margin }) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { connectors: { connect, drag }, hasSelectedNode } = useNode((node) => ({
    hasSelectedNode: node.events.selected,
  }));

  return (
    <div 
      ref={(ref) => connect(drag(ref))}
      style={{ margin }}
      className={`w-full py-2 transition-all ${hasSelectedNode ? 'ring-2 ring-primary ring-inset' : (enabled ? 'hover:ring-1 hover:ring-primary/50 hover:ring-inset' : '')}`}
    >
      <div style={{ borderTopWidth: height, borderTopStyle: style, borderTopColor: color, width: '100%' }}></div>
    </div>
  );
};

DividerComponent.craft = {
  displayName: 'Separador',
  props: {
    color: 'var(--border)',
    height: '1px',
    style: 'solid',
    margin: '10px 0'
  },
  related: {
    settings: DividerSettings
  }
};
