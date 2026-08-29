import React from 'react';
import { useNode, useEditor } from '@craftjs/core';
import ContentEditable from 'react-contenteditable';
import { FiCheck } from 'react-icons/fi';
import { SpacingControl } from '../settings/SpacingControl';
import { ShadowControl } from '../settings/ShadowControl';
import { ColorPickerControl } from '../settings/ColorPickerControl';

export const PricingTableSettings = ({ activeTab }) => {
  const { 
    plans, 
    primaryColor, 
    margin, 
    boxShadow,
    actions: { setProp } 
  } = useNode(node => ({
    plans: node.data.props.plans,
    primaryColor: node.data.props.primaryColor,
    margin: node.data.props.margin,
    boxShadow: node.data.props.boxShadow,
  }));

  const addPlan = () => {
    if (plans.length >= 3) return; // Limit to 3 for better layout
    setProp(props => {
      props.plans.push({
        id: Date.now().toString(),
        name: 'Nuevo Plan',
        price: '99',
        currency: '$',
        period: '/mes',
        features: ['Característica 1', 'Característica 2'],
        buttonText: 'Comprar',
        isPopular: false
      });
    });
  };

  const removePlan = (id) => {
    setProp(props => {
      props.plans = props.plans.filter(p => p.id !== id);
    });
  };

  const updatePlan = (id, field, value) => {
    setProp(props => {
      const plan = props.plans.find(p => p.id === id);
      if (plan) plan[field] = value;
    });
  };

  if (activeTab === 'content') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-800 mb-2">Planes ({plans?.length}/3)</label>
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {plans && plans.map((plan, index) => (
              <div key={plan.id} className="p-2 border border-gray-200 rounded relative bg-gray-50 flex flex-col gap-2">
                <button 
                  onClick={() => removePlan(plan.id)}
                  className="absolute top-1 right-1 text-red-500 hover:text-red-700 font-bold"
                >×</button>
                
                <div className="flex gap-2 items-center mb-1">
                  <input type="checkbox" checked={plan.isPopular} onChange={(e) => updatePlan(plan.id, 'isPopular', e.target.checked)} className="rounded text-primary" />
                  <span className="text-[10px] font-bold">Destacado (Popular)</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-gray-500 uppercase tracking-wide">Nombre</label>
                    <input type="text" value={plan.name} onChange={(e) => updatePlan(plan.id, 'name', e.target.value)} className="w-full text-xs border border-gray-300 rounded p-1" />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-500 uppercase tracking-wide">Precio</label>
                    <input type="text" value={plan.price} onChange={(e) => updatePlan(plan.id, 'price', e.target.value)} className="w-full text-xs border border-gray-300 rounded p-1" />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-500 uppercase tracking-wide">Moneda</label>
                    <input type="text" value={plan.currency} onChange={(e) => updatePlan(plan.id, 'currency', e.target.value)} className="w-full text-xs border border-gray-300 rounded p-1" />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-500 uppercase tracking-wide">Periodo</label>
                    <input type="text" value={plan.period} onChange={(e) => updatePlan(plan.id, 'period', e.target.value)} className="w-full text-xs border border-gray-300 rounded p-1" />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-gray-500 uppercase tracking-wide mb-1 block">Texto del Botón</label>
                  <input type="text" value={plan.buttonText} onChange={(e) => updatePlan(plan.id, 'buttonText', e.target.value)} className="w-full text-xs border border-gray-300 rounded p-1" />
                </div>

                <div className="pt-2 border-t border-gray-200 mt-2">
                  <label className="text-[10px] text-gray-500 uppercase tracking-wide mb-2 block">Características ({plan.features.length})</label>
                  <div className="space-y-1.5 mb-2">
                    {plan.features.map((feat, i) => (
                      <div key={i} className="flex gap-1 items-center">
                        <input 
                          type="text" 
                          value={feat} 
                          onChange={(e) => {
                            setProp(props => {
                              const p = props.plans.find(p => p.id === plan.id);
                              if (p) p.features[i] = e.target.value;
                            });
                          }} 
                          className="flex-1 text-[11px] border border-gray-300 rounded p-1 outline-none focus:border-primary" 
                        />
                        <button 
                          onClick={() => {
                            setProp(props => {
                              const p = props.plans.find(p => p.id === plan.id);
                              if (p) p.features.splice(i, 1);
                            });
                          }}
                          className="text-red-500 hover:text-red-700 px-1 font-bold"
                          title="Eliminar"
                        >×</button>
                      </div>
                    ))}
                  </div>
                  <button 
                    onClick={() => {
                      setProp(props => {
                        const p = props.plans.find(p => p.id === plan.id);
                        if (p) p.features.push('Nueva característica');
                      });
                    }}
                    className="w-full py-1 text-[10px] font-bold bg-primary/10 text-primary rounded hover:bg-primary/20 transition border border-primary/20"
                  >
                    + Añadir característica
                  </button>
                </div>
              </div>
            ))}
            
            {plans?.length < 3 && (
              <button onClick={addPlan} className="w-full py-1.5 text-xs bg-gray-100 text-gray-600 font-medium rounded hover:bg-gray-200">
                + Añadir Plan
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'style') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Color Principal (Botones y Destacado)</label>
          <ColorPickerControl value={primaryColor} onChange={(val) => setProp(props => props.primaryColor = val)} defaultHex={'var(--primary)'} />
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
        <ShadowControl 
          label="Sombra de las Tarjetas" 
          value={boxShadow} 
          onChange={(val) => setProp(props => props.boxShadow = val)} 
        />
      </div>
    );
  }

  return null;
};

export const PricingTableComponent = ({ plans, primaryColor, margin, boxShadow }) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { connectors: { connect, drag }, hasSelectedNode, actions: { setProp } } = useNode((node) => ({
    hasSelectedNode: node.events.selected,
  }));

  const cols = plans?.length === 1 ? 'grid-cols-1 max-w-sm' : plans?.length === 2 ? 'grid-cols-1 md:grid-cols-2 max-w-3xl' : 'grid-cols-1 md:grid-cols-3';

  const shadowClass = boxShadow && boxShadow.startsWith('shadow') ? boxShadow : '';
  const customShadowStyle = boxShadow && !boxShadow.startsWith('shadow') ? boxShadow : undefined;

  return (
    <div 
      ref={(ref) => connect(drag(ref))}
      style={{ margin }}
      className={`relative transition-all duration-200 w-full flex justify-center ${hasSelectedNode ? 'ring-2 ring-primary ring-inset z-10' : (enabled ? 'hover:ring-1 hover:ring-primary/50' : '')}`}
    >
      <div className={`w-full grid ${cols} gap-6`}>
        {plans && plans.map((plan, index) => (
          <div 
            key={plan.id} 
            className={`relative flex flex-col p-6 bg-white rounded-2xl border-2 transition-transform hover:-translate-y-1 ${shadowClass || 'shadow-lg'} ${plan.isPopular ? 'scale-105 z-10' : 'border-transparent'}`}
            style={{ borderColor: plan.isPopular ? primaryColor : '#f3f4f6', boxShadow: customShadowStyle }}
          >
            {plan.isPopular && (
              <div 
                className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide"
                style={{ backgroundColor: primaryColor }}
              >
                Más Popular
              </div>
            )}
            
            <div className="text-center mb-6">
              <h3 className="text-xl font-medium text-gray-900 mb-2">{plan.name}</h3>
              <div className="flex justify-center items-baseline text-gray-900">
                <span className="text-3xl font-extrabold tracking-tight">{plan.currency}</span>
                <span className="text-5xl font-extrabold tracking-tight">{plan.price}</span>
                <span className="text-xl font-medium text-gray-500">{plan.period}</span>
              </div>
            </div>

            <ul className="flex-1 space-y-4 mb-6">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-start">
                  <FiCheck className="shrink-0 h-5 w-5 mr-3" style={{ color: primaryColor }} />
                  <ContentEditable
                    html={feature}
                    disabled={!hasSelectedNode}
                    onChange={(e) => {
                      setProp(props => {
                        const idx = props.plans.findIndex(p => p.id === plan.id);
                        if (idx !== -1) props.plans[idx].features[i] = e.target.value;
                      });
                    }}
                    tagName="span"
                    className="text-gray-600 text-sm outline-none w-full"
                  />
                </li>
              ))}
            </ul>

            <button 
              className="w-full block text-center rounded-lg px-4 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 mt-auto"
              style={{ backgroundColor: plan.isPopular ? primaryColor : 'var(--text)' }}
            >
              {plan.buttonText}
            </button>
            
            <div className="absolute inset-0 z-10 pointer-events-none"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

PricingTableComponent.craft = {
  displayName: 'Tabla de Precios',
  props: {
    primaryColor: 'var(--primary)',
    margin: '0 auto 40px auto',
    boxShadow: 'shadow-lg',
    plans: [
      {
        id: '1',
        name: 'Básico',
        price: '19',
        currency: '$',
        period: '/mes',
        features: ['Acceso a funciones básicas', 'Soporte por email', '1 Usuario'],
        buttonText: 'Comenzar',
        isPopular: false
      },
      {
        id: '2',
        name: 'Profesional',
        price: '49',
        currency: '$',
        period: '/mes',
        features: ['Todas las funciones básicas', 'Soporte prioritario 24/7', 'Usuarios ilimitados', 'Estadísticas avanzadas'],
        buttonText: 'Mejor Opción',
        isPopular: true
      },
      {
        id: '3',
        name: 'Empresa',
        price: '99',
        currency: '$',
        period: '/mes',
        features: ['Funciones profesionales', 'Gerente de cuenta dedicado', 'API de acceso completo', 'SSO'],
        buttonText: 'Contactar Ventas',
        isPopular: false
      }
    ]
  },
  related: {
    settings: PricingTableSettings
  }
};
