import React from 'react';
import { useNode, useEditor } from '@craftjs/core';
import { useDevice } from '../../../context/DeviceContext';
import { ColorPickerControl } from '../settings/ColorPickerControl';
import { SpacingControl } from '../settings/SpacingControl';
import { ShadowControl } from '../settings/ShadowControl';

export const GridComponentSettings = () => {
  const { colsDesktop, colsTablet, colsMobile, gap, padding, margin, background, borderRadius, border, boxShadow, actions: { setProp } } = useNode(node => ({
    colsDesktop: node.data.props.colsDesktop,
    colsTablet: node.data.props.colsTablet,
    colsMobile: node.data.props.colsMobile,
    gap: node.data.props.gap,
    padding: node.data.props.padding,
    margin: node.data.props.margin,
    background: node.data.props.background,
    borderRadius: node.data.props.borderRadius,
    border: node.data.props.border,
    boxShadow: node.data.props.boxShadow
  }));

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Columnas (Escritorio)</label>
        <input type="range" min="1" max="12" value={colsDesktop} onChange={(e) => setProp(props => props.colsDesktop = Number(e.target.value))} className="w-full" />
        <div className="text-center text-xs text-gray-500">{colsDesktop} columnas</div>
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Columnas (Tablet)</label>
        <input type="range" min="1" max="8" value={colsTablet} onChange={(e) => setProp(props => props.colsTablet = Number(e.target.value))} className="w-full" />
        <div className="text-center text-xs text-gray-500">{colsTablet} columnas</div>
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Columnas (Móvil)</label>
        <input type="range" min="1" max="4" value={colsMobile} onChange={(e) => setProp(props => props.colsMobile = Number(e.target.value))} className="w-full" />
        <div className="text-center text-xs text-gray-500">{colsMobile} columnas</div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Espaciado entre columnas (Gap en px)</label>
        <input type="number" value={gap} onChange={(e) => setProp(props => props.gap = Number(e.target.value))} className="w-full text-sm border-gray-300 rounded p-1.5 border bg-white" />
      </div>

      <ColorPickerControl label="Color de Fondo" value={background} onChange={(val) => setProp(props => props.background = val)} defaultHex="transparent" />
      <SpacingControl label="Padding" value={padding} onChange={(val) => setProp(props => props.padding = val)} />
      <SpacingControl label="Margin" value={margin} onChange={(val) => setProp(props => props.margin = val)} />
      
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Borde (CSS)</label>
        <input type="text" value={border} placeholder="Ej. 1px solid #ccc" onChange={(e) => setProp(props => props.border = e.target.value)} className="w-full text-sm border-gray-300 rounded p-1.5 border bg-white" />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Borde Redondeado</label>
        <input type="text" value={borderRadius} placeholder="Ej. 8px" onChange={(e) => setProp(props => props.borderRadius = e.target.value)} className="w-full text-sm border-gray-300 rounded p-1.5 border bg-white" />
      </div>

      <ShadowControl label="Sombra" value={boxShadow} onChange={(val) => setProp(props => props.boxShadow = val)} />
    </div>
  );
};

export const GridComponent = ({ colsDesktop = 3, colsTablet = 2, colsMobile = 1, gap = 16, padding = '20px', margin = '0', background = 'transparent', borderRadius = '0px', border = 'none', boxShadow = 'none', children }) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { connectors: { connect, drag }, selected } = useNode(state => ({
    selected: state.events.selected
  }));

  const device = useDevice();
  
  let currentCols = colsDesktop;
  if (device === 'tablet') currentCols = colsTablet;
  if (device === 'mobile') currentCols = colsMobile;

  const style = {
    display: 'grid',
    gridTemplateColumns: `repeat(${currentCols}, 1fr)`,
    gap: `${gap}px`,
    width: '100%',
    padding,
    margin,
    background,
    borderRadius,
    border,
    boxShadow,
    boxSizing: 'border-box'
  };

  return (
    <div 
      ref={ref => connect(drag(ref))}
      style={style}
      className={`${selected ? 'ring-2 ring-primary ring-inset' : (enabled ? 'hover:outline hover:outline-1 hover:outline-gray-300 hover:outline-dashed' : '')} min-h-[60px]`}
    >
      {React.Children.count(children) === 0 ? (
        <div style={{gridColumn: '1 / -1'}} className="w-full h-full min-h-[60px] flex items-center justify-center border border-dashed border-blue-300 bg-blue-50 text-blue-500 text-xs font-medium opacity-50 pointer-events-none">
          Arrastra elementos aquí (Grid de {currentCols} columnas)
        </div>
      ) : children}
    </div>
  );
};

GridComponent.craft = {
  displayName: 'Grid (Columnas)',
  props: {
    colsDesktop: 3,
    colsTablet: 2,
    colsMobile: 1,
    gap: 16,
    padding: '20px',
    margin: '0',
    background: 'transparent',
    borderRadius: '0px',
    border: 'none',
    boxShadow: 'none'
  },
  rules: {
    canDrag: () => true,
    canDrop: () => true,
  },
  related: {
    settings: GridComponentSettings
  }
};
