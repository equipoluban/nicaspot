import React from 'react';
import { useNode, useEditor } from '@craftjs/core';
import { FiShoppingCart } from 'react-icons/fi';
import { SpacingControl } from '../settings/SpacingControl';
import { ColorPickerControl } from '../settings/ColorPickerControl';

export const CheckoutSettings = ({ activeTab }) => {
  const { 
    buttonText, buttonColor, buttonTextColor,
    title, showPhone, showAddress, showNotes,
    margin, borderRadius,
    actions: { setProp } 
  } = useNode(node => ({
    buttonText: node.data.props.buttonText,
    buttonColor: node.data.props.buttonColor,
    buttonTextColor: node.data.props.buttonTextColor,
    title: node.data.props.title,
    showPhone: node.data.props.showPhone,
    showAddress: node.data.props.showAddress,
    showNotes: node.data.props.showNotes,
    margin: node.data.props.margin,
    borderRadius: node.data.props.borderRadius,
  }));

  if (activeTab === 'content') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Título del Formulario</label>
          <input 
            type="text" 
            value={title || ''} 
            onChange={(e) => setProp(props => props.title = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Texto del Botón</label>
          <input 
            type="text" 
            value={buttonText || ''} 
            onChange={(e) => setProp(props => props.buttonText = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
          />
        </div>
        
        <div className="pt-2">
          <label className="block text-xs font-bold text-gray-800 mb-2">Campos a Mostrar</label>
          <div className="space-y-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={showPhone} onChange={e => setProp(p => p.showPhone = e.target.checked)} className="rounded text-primary focus:ring-primary" /> 
              Teléfono
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={showAddress} onChange={e => setProp(p => p.showAddress = e.target.checked)} className="rounded text-primary focus:ring-primary" /> 
              Dirección de Envío
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={showNotes} onChange={e => setProp(p => p.showNotes = e.target.checked)} className="rounded text-primary focus:ring-primary" /> 
              Notas Adicionales
            </label>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'style') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Color del Botón</label>
          <ColorPickerControl value={buttonColor} onChange={(val) => setProp(props => props.buttonColor = val)} defaultHex={'var(--success)'} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Color del Texto del Botón</label>
          <ColorPickerControl value={buttonTextColor} onChange={(val) => setProp(props => props.buttonTextColor = val)} defaultHex={'#ffffff'} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Bordes Redondeados (General)</label>
          <input 
            type="text" 
            value={borderRadius || ''} 
            onChange={(e) => setProp(props => props.borderRadius = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="ej. 8px"
          />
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

export const CheckoutComponent = ({ 
  buttonText, buttonColor, buttonTextColor, title, showPhone, showAddress, showNotes, margin, borderRadius 
}) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { connectors: { connect, drag }, hasSelectedNode } = useNode((node) => ({
    hasSelectedNode: node.events.selected,
  }));

  return (
    <div 
      ref={(ref) => connect(drag(ref))}
      style={{ margin, borderRadius }}
      className={`relative transition-all duration-200 bg-white border border-gray-200 shadow-sm p-6 max-w-lg mx-auto ${hasSelectedNode ? 'ring-2 ring-primary ring-inset z-10' : (enabled ? 'hover:ring-1 hover:ring-primary/50' : '')}`}
    >
      <h2 className="text-xl font-bold text-gray-800 mb-4 pb-2 border-b">{title}</h2>
      
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
            <input disabled type="text" className="w-full border-gray-300 rounded-md border p-2 bg-gray-50" placeholder="Juan" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Apellido</label>
            <input disabled type="text" className="w-full border-gray-300 rounded-md border p-2 bg-gray-50" placeholder="Pérez" />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Correo Electrónico</label>
          <input disabled type="email" className="w-full border-gray-300 rounded-md border p-2 bg-gray-50" placeholder="juan@ejemplo.com" />
        </div>

        {showPhone && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
            <input disabled type="tel" className="w-full border-gray-300 rounded-md border p-2 bg-gray-50" placeholder="+123456789" />
          </div>
        )}

        {showAddress && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Dirección de Envío</label>
            <textarea disabled className="w-full border-gray-300 rounded-md border p-2 bg-gray-50 min-h-[60px]" placeholder="Calle Principal 123..." />
          </div>
        )}

        {showNotes && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notas del Pedido (Opcional)</label>
            <textarea disabled className="w-full border-gray-300 rounded-md border p-2 bg-gray-50 min-h-[60px]" placeholder="Instrucciones especiales para la entrega..." />
          </div>
        )}
        
        <div className="pt-4 mt-4 border-t border-gray-100">
          <button 
            type="button"
            style={{ backgroundColor: buttonColor, color: buttonTextColor, borderRadius }}
            className="w-full py-3 px-4 font-bold text-center transition-opacity hover:opacity-90 flex justify-center items-center gap-2"
          >
            <FiShoppingCart /> {buttonText}
          </button>
        </div>
      </form>
      
      {/* Overlay in edit mode */}
      <div className="absolute inset-0 z-10"></div>
    </div>
  );
};

CheckoutComponent.craft = {
  displayName: 'Checkout',
  props: {
    title: 'Información de Pago',
    buttonText: 'Completar Pedido',
    buttonColor: 'var(--success)',
    buttonTextColor: '#ffffff',
    showPhone: true,
    showAddress: true,
    showNotes: false,
    margin: '0 auto 20px auto',
    borderRadius: '8px'
  },
  related: {
    settings: CheckoutSettings
  }
};
