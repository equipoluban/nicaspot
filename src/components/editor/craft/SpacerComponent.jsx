import React from 'react';
import { useNode, useEditor } from '@craftjs/core';

export const SpacerSettings = ({ activeTab }) => {
  const { height, actions: { setProp } } = useNode(node => ({
    height: node.data.props.height,
  }));

  if (activeTab === 'style' || activeTab === 'content') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Altura del Espaciador</label>
          <input 
            type="text" 
            value={height || ''} 
            onChange={(e) => setProp(props => props.height = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="ej. 50px o 5vh"
          />
        </div>
      </div>
    );
  }

  return null;
};

export const SpacerComponent = ({ height }) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { connectors: { connect, drag }, hasSelectedNode } = useNode((node) => ({
    hasSelectedNode: node.events.selected,
  }));

  return (
    <div 
      ref={(ref) => connect(drag(ref))}
      style={{ height }}
      className={`w-full transition-all ${hasSelectedNode ? 'bg-primary/10/50 border border-primary/30 border-dashed ring-2 ring-primary ring-inset' : (enabled ? 'hover:bg-primary/10/30 hover:border-primary/30 hover:border-dashed hover:ring-1 hover:ring-primary/50' : '')}`}
    >
      {/* Indicador visual solo cuando está seleccionado */}
      {hasSelectedNode && (
        <div className="w-full h-full flex items-center justify-center text-primary/50 text-xs font-medium select-none">
          Espaciador ({height})
        </div>
      )}
    </div>
  );
};

SpacerComponent.craft = {
  displayName: 'Espaciador',
  props: {
    height: '50px'
  },
  related: {
    settings: SpacerSettings
  }
};
