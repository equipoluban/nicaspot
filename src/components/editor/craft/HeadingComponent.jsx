import React, { useState, useEffect } from 'react';
import { useNode, useEditor } from '@craftjs/core';
import ContentEditable from 'react-contenteditable';
import { useDevice } from '../../../context/DeviceContext';
import { getResponsiveValue, setResponsiveProp } from '../../../utils/responsiveProps';
import { SpacingControl } from '../settings/SpacingControl';
import { ColorPickerControl } from '../settings/ColorPickerControl';

export const HeadingSettings = ({ activeTab }) => {
  const { color, fontSize, textAlign, fontWeight, tag, margin, htmlId, actions: { setProp } } = useNode(node => ({
    color: node.data.props.color,
    fontSize: node.data.props.fontSize,
    textAlign: node.data.props.textAlign,
    fontWeight: node.data.props.fontWeight,
    tag: node.data.props.tag,
    margin: node.data.props.margin,
    htmlId: node.data.props.htmlId,
  }));

  const device = useDevice();

  const currentColor = getResponsiveValue(color, device) || '#000000';
  const currentFontSize = getResponsiveValue(fontSize, device) || '';
  const currentTextAlign = getResponsiveValue(textAlign, device) || 'left';
  const currentFontWeight = getResponsiveValue(fontWeight, device) || 'bold';
  const currentMargin = getResponsiveValue(margin, device) || '';

  if (activeTab === 'content') {
    return (
      <div className="space-y-4">
        <div className="p-3 bg-primary/10 text-primary text-xs rounded-md border border-primary/20">
          Haz clic directamente en el título del lienzo para editar el texto.
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Etiqueta HTML (SEO)</label>
          <select 
            value={tag || 'h2'} 
            onChange={(e) => setProp(props => props.tag = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border bg-white outline-none focus:border-primary"
          >
            <option value="h1">H1 (Título Principal)</option>
            <option value="h2">H2 (Subtítulo)</option>
            <option value="h3">H3</option>
            <option value="h4">H4</option>
            <option value="h5">H5</option>
            <option value="h6">H6</option>
          </select>
        </div>
      </div>
    );
  }

  if (activeTab === 'style') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Color de Título</label>
          <ColorPickerControl value={currentColor} onChange={(val) => setResponsiveProp(setProp, 'color', device, val)} defaultHex={'#000000'} />
        </div>
        
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Tamaño de Fuente</label>
          <input 
            type="text" 
            value={currentFontSize} 
            onChange={(e) => setResponsiveProp(setProp, 'fontSize', device, e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="ej. 32px o 2rem"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Grosor (Font Weight)</label>
          <select 
            value={currentFontWeight} 
            onChange={(e) => setResponsiveProp(setProp, 'fontWeight', device, e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border bg-white outline-none focus:border-primary"
          >
            <option value="normal">Normal (400)</option>
            <option value="medium">Medio (500)</option>
            <option value="semibold">Semi Negrita (600)</option>
            <option value="bold">Negrita (700)</option>
            <option value="800">Extra Negrita (800)</option>
            <option value="900">Black (900)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Alineación</label>
          <div className="flex bg-gray-100 rounded-md p-1 gap-1">
             {['left', 'center', 'right', 'justify'].map(align => (
               <button
                 key={align}
                 onClick={() => setResponsiveProp(setProp, 'textAlign', device, align)}
                 className={`flex-1 py-1 text-xs rounded ${currentTextAlign === align ? 'bg-white shadow-sm font-bold' : 'text-gray-500 hover:text-gray-700'}`}
               >
                 {align === 'left' ? 'Izq' : align === 'center' ? 'Centro' : align === 'right' ? 'Der' : 'Just'}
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
          label="Margen (Margin)" 
          value={currentMargin} 
          onChange={(val) => setResponsiveProp(setProp, 'margin', device, val)} 
        />
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">ID HTML (Para Enlaces)</label>
          <input 
            type="text" 
            value={htmlId || ''} 
            onChange={(e) => setProp(props => props.htmlId = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="ej. titulo-principal"
          />
        </div>
      </div>
    );
  }

  return null;
};

export const HeadingComponent = ({ text, color, fontSize, textAlign, fontWeight, tag, margin, htmlId }) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { connectors: { connect, drag }, hasSelectedNode, actions: { setProp }, nodeId } = useNode((node) => ({
    hasSelectedNode: node.events.selected,
    nodeId: node.id
  }));
  const device = useDevice();

  const [editable, setEditable] = useState(false);

  useEffect(() => {
    if (!hasSelectedNode) {
      setEditable(false);
    }
  }, [hasSelectedNode]);

  const TagName = tag || 'h2';

  // Resolver valores responsive
  const resolvedColor = getResponsiveValue(color, device);
  const resolvedFontSize = getResponsiveValue(fontSize, device);
  const resolvedTextAlign = getResponsiveValue(textAlign, device);
  const resolvedFontWeight = getResponsiveValue(fontWeight, device);
  const resolvedMargin = getResponsiveValue(margin, device);

  return (
    <div 
      ref={(ref) => connect(drag(ref))}
      onClick={() => {
        if (enabled) setEditable(true);
      }}
      style={{ margin: resolvedMargin }}
      id={htmlId || `titulo-${nodeId}`}
      className={`transition-all duration-200 w-full ${hasSelectedNode ? 'ring-2 ring-primary ring-inset relative z-10' : (enabled ? 'hover:ring-1 hover:ring-primary/50 hover:ring-inset' : '')}`}
    >
      <ContentEditable
        html={text}
        disabled={!editable}
        onChange={(e) => setProp(props => props.text = e.target.value)}
        tagName={TagName}
        style={{ color: resolvedColor, fontSize: resolvedFontSize, textAlign: resolvedTextAlign, fontWeight: resolvedFontWeight, margin: 0, outline: 'none' }}
      />
    </div>
  );
};

HeadingComponent.craft = {
  displayName: 'Encabezado',
  props: {
    text: 'Añade tu encabezado aquí',
    color: { desktop: 'var(--text)', tablet: 'var(--text)', mobile: 'var(--text)' },
    fontSize: { desktop: '32px', tablet: '28px', mobile: '24px' },
    textAlign: { desktop: 'left', tablet: 'left', mobile: 'left' },
    fontWeight: { desktop: 'bold', tablet: 'bold', mobile: 'bold' },
    tag: 'h2',
    margin: { desktop: '0 0 15px 0', tablet: '0 0 12px 0', mobile: '0 0 10px 0' },
    htmlId: ''
  },
  related: {
    settings: HeadingSettings
  }
};
