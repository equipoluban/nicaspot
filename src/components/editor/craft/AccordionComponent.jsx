import React, { useState } from 'react';
import { useNode, useEditor } from '@craftjs/core';
import { FiChevronDown, FiChevronUp, FiList } from 'react-icons/fi';
import ContentEditable from 'react-contenteditable';
import { SpacingControl } from '../settings/SpacingControl';
import { ColorPickerControl } from '../settings/ColorPickerControl';

export const AccordionSettings = ({ activeTab }) => {
  const { 
    items, 
    color, 
    titleColor,
    contentColor,
    borderColor,
    margin, 
    actions: { setProp } 
  } = useNode(node => ({
    items: node.data.props.items,
    color: node.data.props.color,
    titleColor: node.data.props.titleColor,
    contentColor: node.data.props.contentColor,
    borderColor: node.data.props.borderColor,
    margin: node.data.props.margin,
  }));

  const addItem = () => {
    setProp(props => {
      props.items.push({ id: Date.now().toString(), title: 'Nuevo Elemento', content: 'Contenido del elemento' });
    });
  };

  const removeItem = (id) => {
    setProp(props => {
      props.items = props.items.filter(item => item.id !== id);
    });
  };

  const updateItemTitle = (id, newTitle) => {
    setProp(props => {
      const item = props.items.find(i => i.id === id);
      if (item) item.title = newTitle;
    });
  };

  const updateItemContent = (id, newContent) => {
    setProp(props => {
      const item = props.items.find(i => i.id === id);
      if (item) item.content = newContent;
    });
  };

  if (activeTab === 'content') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-800 mb-2">Elementos del Acordeón</label>
          <div className="space-y-3">
            {items && items.map((item, index) => (
              <div key={item.id} className="p-2 border border-gray-200 rounded relative bg-gray-50">
                <button 
                  onClick={() => removeItem(item.id)}
                  className="absolute top-1 right-1 text-red-500 hover:text-red-700 font-bold"
                >×</button>
                <div className="mb-2">
                  <label className="text-[10px] text-gray-500 uppercase tracking-wide">Título</label>
                  <input 
                    type="text" 
                    value={item.title} 
                    onChange={(e) => updateItemTitle(item.id, e.target.value)} 
                    className="w-full text-xs border-gray-300 rounded p-1 outline-none border focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-500 uppercase tracking-wide">Contenido</label>
                  <textarea 
                    value={item.content} 
                    onChange={(e) => updateItemContent(item.id, e.target.value)} 
                    className="w-full text-xs border-gray-300 rounded p-1 outline-none border focus:border-primary min-h-[50px]"
                  />
                </div>
              </div>
            ))}
            
            <button 
              onClick={addItem}
              className="w-full py-1.5 text-xs bg-gray-100 text-gray-600 font-medium rounded hover:bg-gray-200 flex items-center justify-center gap-1"
            >
              + Añadir Elemento
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'style') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Color Principal (Icono y Hover)</label>
          <ColorPickerControl value={color} onChange={(val) => setProp(props => props.color = val)} defaultHex={'var(--primary)'} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Color del Título</label>
          <ColorPickerControl value={titleColor} onChange={(val) => setProp(props => props.titleColor = val)} defaultHex={'var(--text)'} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Color del Contenido</label>
          <ColorPickerControl value={contentColor} onChange={(val) => setProp(props => props.contentColor = val)} defaultHex={'var(--text-muted)'} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Color de Bordes</label>
          <ColorPickerControl value={borderColor} onChange={(val) => setProp(props => props.borderColor = val)} defaultHex={'var(--border)'} />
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

export const AccordionComponent = ({ items, color, titleColor, contentColor, borderColor, margin }) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { connectors: { connect, drag }, hasSelectedNode, actions: { setProp } } = useNode((node) => ({
    hasSelectedNode: node.events.selected,
  }));

  const [openItems, setOpenItems] = useState({});

  const toggleItem = (id) => {
    setOpenItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  return (
    <div 
      ref={(ref) => connect(drag(ref))}
      style={{ margin }}
      className={`transition-all duration-200 w-full ${hasSelectedNode ? 'ring-2 ring-primary ring-inset' : (enabled ? 'hover:ring-1 hover:ring-primary/50' : '')}`}
    >
      <div className="w-full flex flex-col" style={{ borderTop: `1px solid ${borderColor}` }}>
        {items && items.map((item, index) => (
          <div key={item.id} className="w-full" style={{ borderBottom: `1px solid ${borderColor}` }}>
            <button
              onClick={() => toggleItem(item.id)}
              className="w-full py-4 px-2 flex justify-between items-center text-left hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <span className="font-medium" style={{ color: titleColor }}>{item.title}</span>
              <span style={{ color: color }}>
                {openItems[item.id] ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}
              </span>
            </button>
            
            {openItems[item.id] && (
              <div className="px-2 pb-4 pt-1">
                <ContentEditable
                  html={item.content}
                  disabled={!hasSelectedNode}
                  onChange={(e) => {
                    setProp(props => {
                      const idx = props.items.findIndex(i => i.id === item.id);
                      if (idx !== -1) props.items[idx].content = e.target.value;
                    });
                  }}
                  tagName="div"
                  style={{ color: contentColor, fontSize: '0.95rem', lineHeight: '1.5', outline: 'none' }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

AccordionComponent.craft = {
  displayName: 'Acordeón',
  props: {
    items: [
      { id: '1', title: 'Pregunta Frecuente 1', content: 'Haz clic aquí para editar la respuesta de este elemento del acordeón. Puedes incluir descripciones largas o información de soporte.' },
      { id: '2', title: 'Pregunta Frecuente 2', content: 'Las políticas de envío y devoluciones suelen ir en componentes de acordeón como este para ahorrar espacio.' }
    ],
    color: 'var(--primary)',
    titleColor: 'var(--text)',
    contentColor: 'var(--text-muted)',
    borderColor: 'var(--border)',
    margin: '0 0 20px 0'
  },
  related: {
    settings: AccordionSettings
  }
};
