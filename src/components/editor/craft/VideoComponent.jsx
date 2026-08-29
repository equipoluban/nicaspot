import React from 'react';
import { useNode, useEditor } from '@craftjs/core';
import { FiVideo } from 'react-icons/fi';
import { SpacingControl } from '../settings/SpacingControl';
import { ShadowControl } from '../settings/ShadowControl';

export const VideoSettings = ({ activeTab }) => {
  const { videoUrl, width, height, margin, borderRadius, boxShadow, autoPlay, loop, controls, actions: { setProp } } = useNode(node => ({
    videoUrl: node.data.props.videoUrl,
    width: node.data.props.width,
    height: node.data.props.height,
    margin: node.data.props.margin,
    borderRadius: node.data.props.borderRadius,
    boxShadow: node.data.props.boxShadow,
    autoPlay: node.data.props.autoPlay,
    loop: node.data.props.loop,
    controls: node.data.props.controls,
  }));

  if (activeTab === 'content') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">URL del Video (YouTube o Vimeo)</label>
          <input 
            type="text" 
            value={videoUrl || ''} 
            onChange={(e) => setProp(props => props.videoUrl = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="https://www.youtube.com/watch?v=..."
          />
        </div>
        
        <div className="pt-2">
          <label className="block text-xs font-bold text-gray-800 mb-2">Opciones de Reproducción</label>
          <div className="space-y-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={autoPlay} onChange={e => setProp(p => p.autoPlay = e.target.checked)} className="rounded text-primary focus:ring-primary" /> 
              Auto-reproducir (Muteado)
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={loop} onChange={e => setProp(p => p.loop = e.target.checked)} className="rounded text-primary focus:ring-primary" /> 
              Reproducción en Bucle
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={controls} onChange={e => setProp(p => p.controls = e.target.checked)} className="rounded text-primary focus:ring-primary" /> 
              Mostrar Controles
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
            placeholder="ej. 100% o 600px"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Altura (Height)</label>
          <input 
            type="text" 
            value={height || ''} 
            onChange={(e) => setProp(props => props.height = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="ej. 400px o 16:9"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Bordes Redondeados (Border Radius)</label>
          <input 
            type="text" 
            value={borderRadius || ''} 
            onChange={(e) => setProp(props => props.borderRadius = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="ej. 8px"
          />
        </div>
        <ShadowControl 
          label="Sombra (Box Shadow)" 
          value={boxShadow} 
          onChange={(val) => setProp(props => props.boxShadow = val)} 
        />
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

// Helper function to extract video ID and convert to embed URL
const getEmbedUrl = (url, autoPlay, loop, controls) => {
  if (!url) return '';
  
  let embedUrl = '';
  
  // YouTube
  const ytMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/);
  if (ytMatch && ytMatch[1]) {
    embedUrl = `https://www.youtube.com/embed/${ytMatch[1]}?controls=${controls ? 1 : 0}`;
    if (autoPlay) embedUrl += '&autoplay=1&mute=1';
    if (loop) embedUrl += `&loop=1&playlist=${ytMatch[1]}`;
    return embedUrl;
  }
  
  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/(?:[^\/]*)\/videos\/|album\/(?:\d+)\/video\/|video\/|)(\d+)(?:[a-zA-Z0-9_\-]+)?/i);
  if (vimeoMatch && vimeoMatch[1]) {
    embedUrl = `https://player.vimeo.com/video/${vimeoMatch[1]}?`;
    if (!controls) embedUrl += '&controls=0';
    if (autoPlay) embedUrl += '&autoplay=1&muted=1';
    if (loop) embedUrl += '&loop=1';
    return embedUrl;
  }
  
  // If it's already an embed or standard video file
  return url;
};

export const VideoComponent = ({ videoUrl, width, height, margin, borderRadius, boxShadow, autoPlay, loop, controls }) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { connectors: { connect, drag }, hasSelectedNode } = useNode((node) => ({
    hasSelectedNode: node.events.selected,
  }));

  const embedUrl = getEmbedUrl(videoUrl, autoPlay, loop, controls);

  const shadowClass = boxShadow && boxShadow.startsWith('shadow') ? boxShadow : '';
  const customShadowStyle = boxShadow && !boxShadow.startsWith('shadow') ? boxShadow : undefined;

  return (
    <div 
      ref={(ref) => connect(drag(ref))}
      style={{ margin, width, borderRadius, boxShadow: customShadowStyle, overflow: 'hidden' }}
      className={`relative transition-all duration-200 flex justify-center ${shadowClass} ${hasSelectedNode ? 'ring-2 ring-primary ring-inset z-10' : (enabled ? 'hover:ring-1 hover:ring-primary/50' : '')}`}
    >
      {embedUrl ? (
        <iframe 
          src={embedUrl}
          style={{ width: '100%', height: height === '16:9' ? 'auto' : height, aspectRatio: height === '16:9' ? '16/9' : 'auto' }}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="pointer-events-none" // Prevents iframe from capturing drag events during edit mode
        />
      ) : (
        <div style={{ width: '100%', height: height === '16:9' ? 'auto' : height, aspectRatio: height === '16:9' ? '16/9' : 'auto' }} className="bg-gray-100 flex flex-col items-center justify-center text-gray-400 min-h-[250px]">
          <FiVideo size={48} className="mb-2 text-gray-300" />
          <p className="text-sm">Configura la URL del Video</p>
        </div>
      )}
      
      {/* Overlay to allow dragging and clicking on the iframe area */}
      <div className="absolute inset-0 z-10"></div>
    </div>
  );
};

VideoComponent.craft = {
  displayName: 'Video',
  props: {
    videoUrl: '',
    width: '100%',
    height: '16:9',
    margin: '0 0 20px 0',
    borderRadius: '8px',
    boxShadow: '',
    autoPlay: false,
    loop: false,
    controls: true,
  },
  related: {
    settings: VideoSettings
  }
};
