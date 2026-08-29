import React, { useState, useEffect } from 'react';
import { useNode, useEditor } from '@craftjs/core';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { useDevice } from '../../../context/DeviceContext';
import { getResponsiveValue, setResponsiveProp } from '../../../utils/responsiveProps';
import { SpacingControl } from '../settings/SpacingControl';
import { ColorPickerControl } from '../settings/ColorPickerControl';

export const TextSettings = ({ activeTab }) => {
  const { color, fontSize, textAlign, margin, padding, htmlId, actions: { setProp } } = useNode(node => ({
    color: node.data.props.color,
    fontSize: node.data.props.fontSize,
    textAlign: node.data.props.textAlign,
    margin: node.data.props.margin,
    padding: node.data.props.padding,
    htmlId: node.data.props.htmlId,
  }));

  const device = useDevice();

  // Obtener los valores para el dispositivo activo
  const currentColor = getResponsiveValue(color, device) || '#000000';
  const currentFontSize = getResponsiveValue(fontSize, device) || '';
  const currentTextAlign = getResponsiveValue(textAlign, device) || 'left';
  const currentMargin = getResponsiveValue(margin, device) || '';
  const currentPadding = getResponsiveValue(padding, device) || '';

  if (activeTab === 'content') {
    return (
      <div className="space-y-4">
        <div className="p-3 bg-primary/10 text-primary text-xs rounded-md border border-primary/20">
          Haz clic directamente en el texto del lienzo para editar el contenido usando el editor (WYSIWYG).
        </div>
      </div>
    );
  }

  if (activeTab === 'style') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Color de Texto</label>
          <ColorPickerControl value={currentColor} onChange={(val) => setResponsiveProp(setProp, 'color', device, val)} defaultHex={'#000000'} />
        </div>
        
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Tamaño de Fuente</label>
          <input 
            type="text" 
            value={currentFontSize} 
            onChange={(e) => setResponsiveProp(setProp, 'fontSize', device, e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="ej. 16px o 1.2rem"
          />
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
        <SpacingControl 
          label="Espaciado (Padding)" 
          value={currentPadding} 
          onChange={(val) => setResponsiveProp(setProp, 'padding', device, val)} 
        />
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">ID HTML (Para Enlaces)</label>
          <input 
            type="text" 
            value={htmlId || ''} 
            onChange={(e) => setProp(props => props.htmlId = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="ej. mi-texto"
          />
        </div>
      </div>
    );
  }

  return null;
};

export const TextComponent = ({ text, color, fontSize, textAlign, margin, padding, htmlId }) => {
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

  // Resolver valores responsive para el dispositivo activo
  const resolvedColor = getResponsiveValue(color, device);
  const resolvedFontSize = getResponsiveValue(fontSize, device);
  const resolvedTextAlign = getResponsiveValue(textAlign, device);
  const resolvedMargin = getResponsiveValue(margin, device);
  const resolvedPadding = getResponsiveValue(padding, device);

  return (
    <div 
      ref={(ref) => connect(drag(ref))}
      onClick={() => {
        if (enabled) setEditable(true);
      }}
      id={htmlId || `elemento-${nodeId}`}
      style={{ color: resolvedColor, fontSize: resolvedFontSize, textAlign: resolvedTextAlign, margin: resolvedMargin, padding: resolvedPadding }}
      className={`transition-all duration-200 ${hasSelectedNode ? 'ring-2 ring-primary ring-inset relative z-10' : (enabled ? 'hover:ring-1 hover:ring-primary/50 hover:ring-inset' : '')}`}
    >
      {editable ? (
        <>
          <style>{`
            #${htmlId || `elemento-${nodeId}`} .ql-toolbar {
              text-align: left !important;
            }
            #${htmlId || `elemento-${nodeId}`} .ql-editor {
              text-align: ${resolvedTextAlign || 'inherit'} !important;
            }
          `}</style>
          <ReactQuill 
            theme="snow" 
            value={text} 
            onChange={(val) => setProp(props => props.text = val)} 
            modules={{
              toolbar: [
                ['bold', 'italic', 'underline', 'strike'],
                [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
                [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                ['link', 'clean']
              ]
            }}
            className="bg-white"
          />
        </>
      ) : (
        <div dangerouslySetInnerHTML={{ __html: text }} />
      )}
    </div>
  );
};

TextComponent.craft = {
  displayName: 'Texto',
  props: {
    text: '<p>Tu texto descriptivo aquí</p>',
    color: { desktop: '#333333', tablet: '#333333', mobile: '#333333' },
    fontSize: { desktop: '16px', tablet: '16px', mobile: '16px' },
    textAlign: { desktop: 'left', tablet: 'left', mobile: 'left' },
    margin: { desktop: '0px', tablet: '0px', mobile: '0px' },
    padding: { desktop: '0px', tablet: '0px', mobile: '0px' },
    htmlId: ''
  },
  related: {
    settings: TextSettings
  }
};
