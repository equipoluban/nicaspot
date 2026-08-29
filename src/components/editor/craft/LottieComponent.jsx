import React from 'react';
import { useNode, useEditor } from '@craftjs/core';
import Lottie from 'lottie-react';
import { FiVideo } from 'react-icons/fi';
import { SpacingControl } from '../settings/SpacingControl';

export const LottieSettings = ({ activeTab }) => {
  const { 
    animationUrl, 
    loop, 
    autoplay, 
    width, 
    margin,
    actions: { setProp } 
  } = useNode(node => ({
    animationUrl: node.data.props.animationUrl,
    loop: node.data.props.loop,
    autoplay: node.data.props.autoplay,
    width: node.data.props.width,
    margin: node.data.props.margin,
  }));

  if (activeTab === 'content') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">URL de Animación JSON (Lottie)</label>
          <input 
            type="text" 
            value={animationUrl || ''} 
            onChange={(e) => setProp(props => props.animationUrl = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="https://assets.../data.json"
          />
          <p className="text-[10px] text-gray-500 mt-1">
            Puedes encontrar animaciones gratuitas en LottieFiles.com. Solo copia el "Asset Link" (.json).
          </p>
        </div>
        
        <div className="pt-2">
          <label className="block text-xs font-bold text-gray-800 mb-2">Comportamiento</label>
          <div className="space-y-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={loop} onChange={e => setProp(p => p.loop = e.target.checked)} className="rounded text-primary focus:ring-primary" /> 
              Reproducir en Bucle (Loop)
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={autoplay} onChange={e => setProp(p => p.autoplay = e.target.checked)} className="rounded text-primary focus:ring-primary" /> 
              Auto-reproducir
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
          <label className="block text-xs font-medium text-gray-700 mb-1">Ancho (Width)</label>
          <input 
            type="text" 
            value={width || ''} 
            onChange={(e) => setProp(props => props.width = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="ej. 300px o 100%"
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

export const LottieComponent = ({ animationUrl, loop, autoplay, width, margin }) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { connectors: { connect, drag }, hasSelectedNode } = useNode((node) => ({
    hasSelectedNode: node.events.selected,
  }));

  const [animationData, setAnimationData] = React.useState(null);
  const [error, setError] = React.useState(false);

  React.useEffect(() => {
    if (animationUrl) {
      setError(false);
      fetch(animationUrl)
        .then(response => response.json())
        .then(data => setAnimationData(data))
        .catch(err => {
          console.error('Error fetching Lottie JSON:', err);
          setError(true);
        });
    } else {
      setAnimationData(null);
    }
  }, [animationUrl]);

  return (
    <div 
      ref={(ref) => connect(drag(ref))}
      style={{ margin, width, maxWidth: '100%' }}
      className={`relative transition-all duration-200 flex justify-center ${hasSelectedNode ? 'ring-2 ring-primary ring-inset z-10' : (enabled ? 'hover:ring-1 hover:ring-primary/50' : '')}`}
    >
      {animationData && !error ? (
        <Lottie 
          animationData={animationData} 
          loop={loop} 
          autoplay={autoplay}
          style={{ width: '100%', height: '100%' }}
        />
      ) : (
        <div style={{ width: '100%', minHeight: '200px' }} className="bg-gray-50 flex flex-col items-center justify-center text-gray-400 rounded-lg border-2 border-dashed border-gray-300">
          <FiVideo size={36} className="mb-2 text-gray-300" />
          <p className="text-xs text-center px-4">
            {error ? "Error al cargar la animación" : "Configura la URL de Lottie JSON"}
          </p>
        </div>
      )}
      
      {/* Overlay to allow dragging and clicking on the lottie animation */}
      <div className="absolute inset-0 z-10 cursor-pointer"></div>
    </div>
  );
};

LottieComponent.craft = {
  displayName: 'Animación Lottie',
  props: {
    animationUrl: 'https://assets2.lottiefiles.com/packages/lf20_mjo5m2cw.json', // Ejemplo de un carrito
    loop: true,
    autoplay: true,
    width: '250px',
    margin: '0 auto 20px auto',
  },
  related: {
    settings: LottieSettings
  }
};
