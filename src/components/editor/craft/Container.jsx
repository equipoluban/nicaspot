import React from 'react';
import { useNode, useEditor } from '@craftjs/core';
import { ImageInputPicker } from '../../media/ImageInputPicker';
import { SpacingControl } from '../settings/SpacingControl';
import { ShadowControl } from '../settings/ShadowControl';
import { ColorPickerControl } from '../settings/ColorPickerControl';
import { useDevice } from '../../../context/DeviceContext';
import { getResponsiveValue, setResponsiveProp } from '../../../utils/responsiveProps';

export const ContainerSettings = ({ activeTab }) => {
  const { 
    background, bgType, bgImage, bgOverlay, bgGradient, gradientType, gradientColor1, gradientColor2,
    overlayType, overlayColor, overlayGradientType, overlayGradientColor1, overlayGradientColor2, overlayOpacity,
    padding, margin, borderRadius, boxShadow, borderColor, borderWidth, display, flexDirection, justifyContent, alignItems, flexWrap, gap, width, height, htmlId, actions: { setProp } 
  } = useNode(node => ({
    background: node.data.props.background,
    bgType: node.data.props.bgType,
    bgImage: node.data.props.bgImage,
    bgOverlay: node.data.props.bgOverlay,
    bgGradient: node.data.props.bgGradient,
    gradientType: node.data.props.gradientType,
    gradientColor1: node.data.props.gradientColor1,
    gradientColor2: node.data.props.gradientColor2,
    overlayType: node.data.props.overlayType,
    overlayColor: node.data.props.overlayColor,
    overlayGradientType: node.data.props.overlayGradientType,
    overlayGradientColor1: node.data.props.overlayGradientColor1,
    overlayGradientColor2: node.data.props.overlayGradientColor2,
    overlayOpacity: node.data.props.overlayOpacity,
    padding: node.data.props.padding,
    margin: node.data.props.margin,
    borderRadius: node.data.props.borderRadius,
    boxShadow: node.data.props.boxShadow,
    borderColor: node.data.props.borderColor,
    borderWidth: node.data.props.borderWidth,
    display: node.data.props.display,
    flexDirection: node.data.props.flexDirection,
    justifyContent: node.data.props.justifyContent,
    alignItems: node.data.props.alignItems,
    flexWrap: node.data.props.flexWrap,
    gap: node.data.props.gap,
    width: node.data.props.width,
    height: node.data.props.height,
    htmlId: node.data.props.htmlId,
  }));

  const device = useDevice();
  // Valores responsivos resueltos para los controles del settings
  const currentPadding = getResponsiveValue(padding, device) || '';
  const currentMargin = getResponsiveValue(margin, device) || '';
  const currentGap = getResponsiveValue(gap, device) || '';
  const currentWidth = getResponsiveValue(width, device) || '100%';
  const currentHeight = getResponsiveValue(height, device) || 'auto';
  const currentDisplay = getResponsiveValue(display, device) || 'block';
  const currentFlexDirection = getResponsiveValue(flexDirection, device) || 'row';
  const currentJustifyContent = getResponsiveValue(justifyContent, device) || 'flex-start';
  const currentAlignItems = getResponsiveValue(alignItems, device) || 'stretch';
  const currentFlexWrap = getResponsiveValue(flexWrap, device) || 'nowrap';

  return (
    <div>
      {activeTab === 'style' && (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Tipo de Fondo</label>
            <select 
              value={bgType || 'color'} 
              onChange={(e) => setProp(props => props.bgType = e.target.value)} 
              className="w-full text-sm border-gray-300 rounded p-1.5 border bg-white mb-3"
            >
              <option value="color">Color Sólido</option>
              <option value="gradient">Degradado</option>
              <option value="image">Imagen</option>
            </select>

            {(!bgType || bgType === 'color') && (
              <div>
                <ColorPickerControl 
                  label="Color de Fondo" 
                  value={background} 
                  onChange={(val) => setProp(props => props.background = val)} 
                  defaultHex="#ffffff" 
                />
              </div>
            )}

            {bgType === 'gradient' && (
              <div className="space-y-3">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <ColorPickerControl 
                      label="Color 1" 
                      value={gradientColor1} 
                      onChange={(val) => setProp(props => props.gradientColor1 = val)} 
                      defaultHex="var(--primary)" 
                    />
                  </div>
                  <div className="flex-1">
                    <ColorPickerControl 
                      label="Color 2" 
                      value={gradientColor2} 
                      onChange={(val) => setProp(props => props.gradientColor2 = val)} 
                      defaultHex="#9333ea" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-2">Dirección / Tipo</label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: 'linear-right', label: '→', bg: `linear-gradient(90deg, ${gradientColor1 || '#3b82f6'}, ${gradientColor2 || '#9333ea'})` },
                      { id: 'linear-bottom', label: '↓', bg: `linear-gradient(180deg, ${gradientColor1 || '#3b82f6'}, ${gradientColor2 || '#9333ea'})` },
                      { id: 'linear-bottom-right', label: '↘', bg: `linear-gradient(135deg, ${gradientColor1 || '#3b82f6'}, ${gradientColor2 || '#9333ea'})` },
                      { id: 'radial', label: '〇', bg: `radial-gradient(circle, ${gradientColor1 || '#3b82f6'}, ${gradientColor2 || '#9333ea'})` }
                    ].map(type => (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => setProp(props => props.gradientType = type.id)}
                        className={`h-10 rounded-lg border-2 flex items-center justify-center text-white font-bold shadow-sm ${(gradientType || 'linear-right') === type.id ? 'border-primary scale-105' : 'border-transparent hover:scale-105'} transition-transform`}
                        style={{ background: type.bg, textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}
                        title={type.id}
                      >
                        {type.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">CSS Avanzado (Opcional)</label>
                  <input 
                    type="text" 
                    value={bgGradient || ''} 
                    onChange={(e) => setProp(props => props.bgGradient = e.target.value)} 
                    className="w-full text-xs border-gray-300 rounded p-1.5 border"
                    placeholder="Si llenas esto, sobrescribe lo de arriba"
                  />
                </div>
              </div>
            )}

            {bgType === 'image' && (
              <div className="space-y-3">
                <ImageInputPicker 
                  label="Imagen de Fondo" 
                  value={bgImage || ''} 
                  onChange={(url) => setProp(props => props.bgImage = url)} 
                  category="banner"
                  helperText="Selecciona una imagen de fondo o sube una nueva a tu galería."
                />
                
                <div className="pt-3 border-t border-gray-200 mt-2">
                  <h4 className="font-bold text-xs text-gray-800 mb-2">Superposición (Overlay)</h4>
                  
                  <div className="mb-2">
                    <label className="block text-[11px] font-medium text-gray-700 mb-1">Tipo de Overlay</label>
                    <select 
                      value={overlayType || 'none'} 
                      onChange={(e) => setProp(props => props.overlayType = e.target.value)} 
                      className="w-full text-xs border-gray-300 rounded p-1.5 border bg-white"
                    >
                      <option value="none">Ninguno</option>
                      <option value="color">Color Clásico</option>
                      <option value="gradient">Degradado</option>
                    </select>
                  </div>

                  {overlayType === 'color' && (
                    <div className="mb-2">
                      <ColorPickerControl 
                        label="Color de Overlay" 
                        value={overlayColor} 
                        onChange={(val) => setProp(props => props.overlayColor = val)} 
                        defaultHex="#000000" 
                      />
                    </div>
                  )}

                  {overlayType === 'gradient' && (
                    <div className="mb-2 space-y-2">
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <ColorPickerControl 
                            label="Color 1" 
                            value={overlayGradientColor1} 
                            onChange={(val) => setProp(props => props.overlayGradientColor1 = val)} 
                            defaultHex="var(--primary)" 
                          />
                        </div>
                        <div className="flex-1">
                          <ColorPickerControl 
                            label="Color 2" 
                            value={overlayGradientColor2} 
                            onChange={(val) => setProp(props => props.overlayGradientColor2 = val)} 
                            defaultHex="#9333ea" 
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-[10px] font-medium text-gray-700 mb-1">Dirección / Tipo</label>
                        <select 
                          value={overlayGradientType || 'linear-right'} 
                          onChange={(e) => setProp(props => props.overlayGradientType = e.target.value)} 
                          className="w-full text-xs border-gray-300 rounded p-1.5 border bg-white"
                        >
                          <option value="linear-right">Derecha (→)</option>
                          <option value="linear-bottom">Abajo (↓)</option>
                          <option value="linear-bottom-right">Diagonal (↘)</option>
                          <option value="radial">Radial (〇)</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {overlayType !== 'none' && (
                    <div className="mb-2">
                      <div className="flex justify-between items-center mb-1">
                        <label className="block text-[11px] font-medium text-gray-700">Opacidad</label>
                        <span className="text-[10px] text-primary font-bold">{Math.round((overlayOpacity ?? 0.5) * 100)}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="1" 
                        step="0.05"
                        value={overlayOpacity ?? 0.5} 
                        onChange={(e) => setProp(props => props.overlayOpacity = parseFloat(e.target.value))} 
                        className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-700 mb-1">Borde (Ancho)</label>
              <input 
                type="text" 
                value={borderWidth || ''} 
                onChange={(e) => setProp(props => props.borderWidth = e.target.value)} 
                className="w-full text-sm border-gray-300 rounded p-1.5 border"
                placeholder="ej. 1px"
              />
            </div>
            <div className="flex-1">
              <ColorPickerControl 
                label="Color Borde" 
                value={borderColor} 
                onChange={(val) => setProp(props => props.borderColor = val)} 
                defaultHex="transparent" 
              />
            </div>
          </div>
          
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Borde Redondeado</label>
            <input 
              type="text" 
              value={borderRadius || ''} 
              onChange={(e) => setProp(props => props.borderRadius = e.target.value)} 
              className="w-full text-sm border-gray-300 rounded p-1.5 border"
              placeholder="ej. 8px"
            />
          </div>
          
          <ShadowControl 
            label="Sombra (Box Shadow)" 
            value={boxShadow} 
            onChange={(val) => setProp(props => props.boxShadow = val)} 
          />
        </div>
      )}

      {activeTab === 'advanced' && (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">ID HTML (Para Enlaces)</label>
            <input 
              type="text" 
              value={htmlId || ''} 
              onChange={(e) => setProp(props => props.htmlId = e.target.value)} 
              className="w-full text-sm border-gray-300 rounded p-1.5 border"
              placeholder="ej. contacto, ofertas"
            />
          </div>
          
          <SpacingControl 
            label="Margen (Exterior)" 
            value={currentMargin} 
            onChange={(val) => setResponsiveProp(setProp, 'margin', device, val)} 
          />
          
          <SpacingControl 
            label="Padding (Interior)" 
            value={currentPadding} 
            onChange={(val) => setResponsiveProp(setProp, 'padding', device, val)} 
          />

          <div className="pt-4 border-t border-gray-200">
            <h4 className="font-bold text-sm text-gray-800 mb-2">Diseño (Flexbox)</h4>
            <div className="space-y-2">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Activar Flex</label>
                <select 
                  value={currentDisplay} 
                  onChange={(e) => setResponsiveProp(setProp, 'display', device, e.target.value)} 
                  className="w-full text-sm border-gray-300 rounded p-1.5 border bg-white"
                >
                  <option value="block">Bloque Normal</option>
                  <option value="flex">Flexbox</option>
                </select>
              </div>

              {currentDisplay === 'flex' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Dirección</label>
                    <select 
                      value={currentFlexDirection} 
                      onChange={(e) => setResponsiveProp(setProp, 'flexDirection', device, e.target.value)} 
                      className="w-full text-sm border-gray-300 rounded p-1.5 border bg-white"
                    >
                      <option value="row">Fila (Horizontal)</option>
                      <option value="column">Columna (Vertical)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Alineación Principal (Justify)</label>
                    <select 
                      value={currentJustifyContent} 
                      onChange={(e) => setResponsiveProp(setProp, 'justifyContent', device, e.target.value)} 
                      className="w-full text-sm border-gray-300 rounded p-1.5 border bg-white"
                    >
                      <option value="flex-start">Inicio</option>
                      <option value="center">Centro</option>
                      <option value="flex-end">Final</option>
                      <option value="space-between">Espacio Entre</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Alineación Cruzada (Items)</label>
                    <select 
                      value={currentAlignItems} 
                      onChange={(e) => setResponsiveProp(setProp, 'alignItems', device, e.target.value)} 
                      className="w-full text-sm border-gray-300 rounded p-1.5 border bg-white"
                    >
                      <option value="stretch">Estirar</option>
                      <option value="flex-start">Inicio</option>
                      <option value="center">Centro</option>
                      <option value="flex-end">Final</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Envoltura (Wrap)</label>
                    <select 
                      value={currentFlexWrap} 
                      onChange={(e) => setResponsiveProp(setProp, 'flexWrap', device, e.target.value)} 
                      className="w-full text-sm border-gray-300 rounded p-1.5 border bg-white"
                    >
                      <option value="nowrap">No Wrap (Una línea)</option>
                      <option value="wrap">Wrap (Multilínea)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Espaciado (Gap)</label>
                    <input 
                      type="text" 
                      value={currentGap} 
                      onChange={(e) => setResponsiveProp(setProp, 'gap', device, e.target.value)} 
                      className="w-full text-sm border-gray-300 rounded p-1.5 border"
                      placeholder="ej. 20px"
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200">
            <h4 className="font-bold text-sm text-gray-800 mb-2">Dimensiones</h4>
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-700 mb-1">Ancho (Width)</label>
                <input 
                  type="text" 
                  value={currentWidth} 
                  onChange={(e) => setResponsiveProp(setProp, 'width', device, e.target.value)} 
                  className="w-full text-sm border-gray-300 rounded p-1.5 border"
                  placeholder="ej. 100% o 500px"
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-700 mb-1">Alto (Height)</label>
                <input 
                  type="text" 
                  value={currentHeight} 
                  onChange={(e) => setResponsiveProp(setProp, 'height', device, e.target.value)} 
                  className="w-full text-sm border-gray-300 rounded p-1.5 border"
                  placeholder="ej. auto o 300px"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const Container = ({ background, bgType, bgImage, bgOverlay, bgGradient, gradientType, gradientColor1, gradientColor2, overlayType, overlayColor, overlayGradientType, overlayGradientColor1, overlayGradientColor2, overlayOpacity, padding, margin, borderRadius, boxShadow, borderColor, borderWidth, display, flexDirection, justifyContent, alignItems, flexWrap, gap, width, height, htmlId, children }) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { connectors: { connect, drag }, hasSelectedNode, isActive, nodeId } = useNode((node) => ({
    hasSelectedNode: node.events.selected,
    isActive: node.events.selected,
    nodeId: node.id
  }));
  const device = useDevice();

  const borderStyle = borderWidth ? `${borderWidth} solid ${borderColor}` : undefined;

  const hexToRgba = (hex, alpha) => {
    if (!hex) return `rgba(0,0,0,${alpha})`;
    if (hex.startsWith('rgba')) return hex.replace(/[\d.]+\)$/g, `${alpha})`);
    if (hex.startsWith('rgb')) return hex.replace(')', `, ${alpha})`).replace('rgb', 'rgba');
    let r = 0, g = 0, b = 0;
    if (hex.length === 4) {
      r = parseInt(hex[1] + hex[1], 16);
      g = parseInt(hex[2] + hex[2], 16);
      b = parseInt(hex[3] + hex[3], 16);
    } else if (hex.length === 7) {
      r = parseInt(hex.substring(1, 3), 16);
      g = parseInt(hex.substring(3, 5), 16);
      b = parseInt(hex.substring(5, 7), 16);
    }
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  let computedBackground = background;
  if (bgType === 'gradient') {
    if (bgGradient) {
      computedBackground = bgGradient;
    } else {
      const type = gradientType || 'linear-right';
      const c1 = gradientColor1 || '#3b82f6';
      const c2 = gradientColor2 || '#9333ea';
      if (type === 'linear-right') computedBackground = `linear-gradient(90deg, ${c1}, ${c2})`;
      else if (type === 'linear-bottom') computedBackground = `linear-gradient(180deg, ${c1}, ${c2})`;
      else if (type === 'linear-bottom-right') computedBackground = `linear-gradient(135deg, ${c1}, ${c2})`;
      else if (type === 'radial') computedBackground = `radial-gradient(circle, ${c1}, ${c2})`;
    }
  } else if (bgType === 'image' && bgImage) {
    if (overlayType === 'color') {
      const c = hexToRgba(overlayColor || '#000000', overlayOpacity ?? 0.5);
      computedBackground = `linear-gradient(${c}, ${c}), url(${bgImage})`;
    } else if (overlayType === 'gradient') {
      const type = overlayGradientType || 'linear-right';
      const op = overlayOpacity ?? 0.5;
      const c1 = hexToRgba(overlayGradientColor1 || '#3b82f6', op);
      const c2 = hexToRgba(overlayGradientColor2 || '#9333ea', op);
      let grad = '';
      if (type === 'linear-right') grad = `linear-gradient(90deg, ${c1}, ${c2})`;
      else if (type === 'linear-bottom') grad = `linear-gradient(180deg, ${c1}, ${c2})`;
      else if (type === 'linear-bottom-right') grad = `linear-gradient(135deg, ${c1}, ${c2})`;
      else if (type === 'radial') grad = `radial-gradient(circle, ${c1}, ${c2})`;
      computedBackground = `${grad}, url(${bgImage})`;
    } else if (bgOverlay) {
      computedBackground = `linear-gradient(${bgOverlay}, ${bgOverlay}), url(${bgImage})`;
    } else {
      computedBackground = `url(${bgImage})`;
    }
  }

  // Resolver valores responsive
  const resolvedPadding = getResponsiveValue(padding, device);
  const resolvedMargin = getResponsiveValue(margin, device);
  const resolvedDisplay = getResponsiveValue(display, device);
  const resolvedFlexDirection = getResponsiveValue(flexDirection, device);
  const resolvedJustifyContent = getResponsiveValue(justifyContent, device);
  const resolvedAlignItems = getResponsiveValue(alignItems, device);
  const resolvedFlexWrap = getResponsiveValue(flexWrap, device);
  const resolvedGap = getResponsiveValue(gap, device);
  const resolvedWidth = getResponsiveValue(width, device);
  const resolvedHeight = getResponsiveValue(height, device);

  const shadowClass = boxShadow && boxShadow.startsWith('shadow') ? boxShadow : '';
  const customShadowStyle = boxShadow && !boxShadow.startsWith('shadow') ? boxShadow : undefined;

  return (
    <div 
      ref={(ref) => connect(drag(ref))}
      id={htmlId || `seccion-${nodeId}`}
      style={{ 
        margin: resolvedMargin, 
        background: computedBackground, 
        backgroundSize: bgType === 'image' ? 'cover' : undefined,
        backgroundPosition: bgType === 'image' ? 'center' : undefined,
        padding: resolvedPadding, 
        borderRadius, 
        boxShadow: customShadowStyle, 
        border: borderStyle, 
        display: resolvedDisplay, 
        flexDirection: resolvedFlexDirection, 
        justifyContent: resolvedJustifyContent, 
        alignItems: resolvedAlignItems, 
        flexWrap: resolvedFlexWrap, 
        gap: resolvedGap, 
        width: resolvedWidth || '100%', 
        height: resolvedHeight || 'auto', 
        maxWidth: '100%' 
      }}
      className={`min-h-[50px] relative transition-all ${shadowClass} ${isActive ? 'ring-2 ring-primary' : (enabled ? 'hover:ring-1 hover:ring-primary/50' : '')}`}
    >
      {isActive && (
        <div className="absolute -top-6 left-0 bg-primary text-white text-xs px-2 py-1 rounded-t shadow z-10">
          Contenedor / Fila
        </div>
      )}
      {children}
    </div>
  );
};

Container.craft = {
  displayName: 'Contenedor',
  props: {
    background: 'var(--background)',
    bgType: 'color',
    bgImage: '',
    bgOverlay: '',
    bgGradient: '',
    gradientType: 'linear-right',
    gradientColor1: 'var(--primary)',
    gradientColor2: '#9333ea',
    overlayType: 'none',
    overlayColor: '#000000',
    overlayGradientType: 'linear-right',
    overlayGradientColor1: 'var(--primary)',
    overlayGradientColor2: '#9333ea',
    overlayOpacity: 0.5,
    padding: { desktop: '20px', tablet: '20px', mobile: '16px' },
    margin: { desktop: '0', tablet: '0', mobile: '0' },
    borderRadius: '0px',
    boxShadow: '',
    borderColor: 'transparent',
    borderWidth: '',
    display: { desktop: 'flex', tablet: 'flex', mobile: 'flex' },
    flexDirection: { desktop: 'column', tablet: 'column', mobile: 'column' },
    justifyContent: { desktop: 'flex-start', tablet: 'flex-start', mobile: 'flex-start' },
    alignItems: { desktop: 'stretch', tablet: 'stretch', mobile: 'stretch' },
    flexWrap: { desktop: 'nowrap', tablet: 'nowrap', mobile: 'nowrap' },
    gap: { desktop: '0px', tablet: '0px', mobile: '0px' },
    width: { desktop: '100%', tablet: '100%', mobile: '100%' },
    height: { desktop: 'auto', tablet: 'auto', mobile: 'auto' },
    htmlId: ''
  },
  related: {
    settings: ContainerSettings
  }
};
