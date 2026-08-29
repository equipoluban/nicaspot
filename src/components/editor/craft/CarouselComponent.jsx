import React from 'react';
import { useNode, useEditor } from '@craftjs/core';
import Slider from 'react-slick';
import { FiImage, FiChevronDown, FiChevronUp, FiTrash2, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { ImageInputPicker } from '../../media/ImageInputPicker';
import { useDevice } from '../../../context/DeviceContext';
import { getResponsiveValue, setResponsiveProp } from '../../../utils/responsiveProps';
import { SpacingControl } from '../settings/SpacingControl';
import { ShadowControl } from '../settings/ShadowControl';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { ColorPickerControl } from '../settings/ColorPickerControl';

export const CarouselSettings = ({ activeTab }) => {
  const { 
    images, 
    dots, 
    arrows,
    infinite, 
    speed, 
    slidesToShow, 
    slidesToScroll, 
    autoplay, 
    autoplaySpeed,
    margin, marginTop, marginRight, marginBottom, marginLeft,
    paddingTop, paddingRight, paddingBottom, paddingLeft,
    imageHeight, objectPosition,
    borderRadius,
    boxShadow,
    actions: { setProp } 
  } = useNode(node => ({
    images: node.data.props.images,
    dots: node.data.props.dots,
    arrows: node.data.props.arrows,
    infinite: node.data.props.infinite,
    speed: node.data.props.speed,
    slidesToShow: node.data.props.slidesToShow,
    slidesToScroll: node.data.props.slidesToScroll,
    autoplay: node.data.props.autoplay,
    autoplaySpeed: node.data.props.autoplaySpeed,
    margin: node.data.props.margin,
    marginTop: node.data.props.marginTop,
    marginRight: node.data.props.marginRight,
    marginBottom: node.data.props.marginBottom,
    marginLeft: node.data.props.marginLeft,
    paddingTop: node.data.props.paddingTop,
    paddingRight: node.data.props.paddingRight,
    paddingBottom: node.data.props.paddingBottom,
    paddingLeft: node.data.props.paddingLeft,
    imageHeight: node.data.props.imageHeight,
    objectPosition: node.data.props.objectPosition,
    borderRadius: node.data.props.borderRadius,
    boxShadow: node.data.props.boxShadow,
  }));
  const device = useDevice();
  const [expandedSlide, setExpandedSlide] = React.useState(null);

  const addImage = () => {
    setProp(props => {
      props.images.push({ 
        id: Date.now().toString(), 
        url: 'https://placehold.co/800x400?text=Nueva+Imagen', 
        alt: 'Nueva Imagen',
        overlayType: 'none',
        overlayColor: '#000000',
        overlayOpacity: 0.5,
        overlayGradientType: 'linear-right',
        overlayGradientColor1: 'var(--primary)',
        overlayGradientColor2: '#9333ea',
        title: '',
        description: '',
        textColor: '#ffffff',
        textAlign: 'center',
        verticalAlign: 'center',
        textShadow: 'drop-shadow-md',
        buttonText: '',
        buttonLink: '',
        buttonColor: 'var(--primary)',
        buttonTextColor: '#ffffff'
      });
    });
  };

  const removeImage = (id) => {
    setProp(props => {
      props.images = props.images.filter(img => img.id !== id);
    });
  };

  const updateSlideProp = (id, key, value) => {
    setProp(props => {
      const slide = props.images.find(i => i.id === id);
      if (slide) slide[key] = value;
    });
  };

  if (activeTab === 'content') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-800 mb-2">Slides del Carrusel ({images?.length || 0})</label>
          <div className="space-y-3 max-h-[500px] overflow-y-auto p-1 custom-scrollbar">
            {images && images.map((img, index) => {
              const imgObj = typeof img === 'string' ? { id: index.toString(), url: img, overlayType: 'none' } : img;
              const isExpanded = expandedSlide === imgObj.id;
              
              return (
                <div key={imgObj.id} className="p-2.5 border border-gray-200 rounded-xl bg-gray-50/80 flex flex-col gap-2">
                  <div className="flex justify-between items-center bg-white p-2 rounded shadow-sm border border-gray-100">
                    <span className="text-xs font-bold text-gray-700 truncate flex-1">
                      {imgObj.title ? imgObj.title.substring(0, 15) + (imgObj.title.length > 15 ? '...' : '') : `Slide #${index + 1}`}
                    </span>
                    <div className="flex gap-1 shrink-0">
                      <button 
                        type="button" 
                        onClick={() => {
                          const nextExpanded = isExpanded ? null : imgObj.id;
                          setExpandedSlide(nextExpanded);
                          if (nextExpanded) {
                            setProp(props => props.activeSlideIndex = index);
                          }
                        }} 
                        className="p-1.5 text-primary hover:bg-primary/10 rounded bg-primary/10/50 border border-primary/20" 
                        title="Editar Detalles"
                      >
                        {isExpanded ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
                      </button>
                      <button type="button" onClick={() => removeImage(imgObj.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded bg-white border border-red-100" title="Eliminar slide">
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm space-y-4 mt-1 animate-fadeIn">
                      <div>
                        <ImageInputPicker 
                          label="Imagen de Fondo"
                          value={imgObj.url}
                          onChange={(url) => updateSlideProp(imgObj.id, 'url', url)}
                          category="general"
                        />
                      </div>

                      <div className="pt-3 border-t border-gray-100">
                        <label className="block text-xs font-bold text-gray-800 mb-2">Overlay (Capa Superior)</label>
                        <select 
                          value={imgObj.overlayType || 'none'} 
                          onChange={(e) => updateSlideProp(imgObj.id, 'overlayType', e.target.value)} 
                          className="w-full text-xs border-gray-300 rounded p-1.5 border bg-white mb-2"
                        >
                          <option value="none">Ninguno</option>
                          <option value="color">Color Sólido</option>
                          <option value="gradient">Degradado</option>
                        </select>
                        
                        {imgObj.overlayType === 'color' && (
                          <ColorPickerControl 
                            value={imgObj.overlayColor} 
                            onChange={(val) => updateSlideProp(imgObj.id, 'overlayColor', val)} 
                            defaultHex="#000000" 
                          />
                        )}

                        {imgObj.overlayType === 'gradient' && (
                          <div className="space-y-2 mb-2">
                            <ColorPickerControl value={imgObj.overlayGradientColor1} onChange={(val) => updateSlideProp(imgObj.id, 'overlayGradientColor1', val)} defaultHex={'var(--primary)'} />
                            <ColorPickerControl value={imgObj.overlayGradientColor2} onChange={(val) => updateSlideProp(imgObj.id, 'overlayGradientColor2', val)} defaultHex={'#9333ea'} />
                          </div>
                        )}
                        <div>
                          <label className="block text-[10px] text-gray-500 mb-1">Descripción</label>
                          <textarea value={imgObj.description || ''} onChange={(e) => updateSlideProp(imgObj.id, 'description', e.target.value)} className="w-full text-xs border-gray-300 rounded p-1.5 border min-h-[40px]" placeholder="Detalles..."/>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <ColorPickerControl 
                                label="Color Texto" 
                                value={imgObj.textColor} 
                                onChange={(val) => updateSlideProp(imgObj.id, 'textColor', val)} 
                                defaultHex="#ffffff" 
                              />
                          </div>
                          <div>
                            <label className="block text-[10px] text-gray-500 mb-1">Alineación H.</label>
                            <select value={imgObj.textAlign || 'center'} onChange={(e) => updateSlideProp(imgObj.id, 'textAlign', e.target.value)} className="w-full text-xs border-gray-300 rounded p-1.5 border bg-white">
                              <option value="left">Izquierda</option>
                              <option value="center">Centro</option>
                              <option value="right">Derecha</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] text-gray-500 mb-1">Alineación Vertical</label>
                          <select value={imgObj.verticalAlign || 'center'} onChange={(e) => updateSlideProp(imgObj.id, 'verticalAlign', e.target.value)} className="w-full text-xs border-gray-300 rounded p-1.5 border bg-white">
                            <option value="flex-start">Arriba</option>
                            <option value="center">Centro</option>
                            <option value="flex-end">Abajo</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] text-gray-500 mb-1">Sombra de Texto</label>
                          <select value={imgObj.textShadow || 'none'} onChange={(e) => updateSlideProp(imgObj.id, 'textShadow', e.target.value)} className="w-full text-xs border-gray-300 rounded p-1.5 border bg-white">
                            <option value="none">Ninguna</option>
                            <option value="drop-shadow-sm">Pequeña</option>
                            <option value="drop-shadow-md">Mediana</option>
                            <option value="drop-shadow-lg">Grande</option>
                            <option value="drop-shadow-xl">Extra Grande</option>
                          </select>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-gray-100 space-y-2">
                        <label className="block text-xs font-bold text-gray-800">Botón de Acción (Opcional)</label>
                        <div>
                          <label className="block text-[10px] text-gray-500 mb-1">Texto del Botón</label>
                          <input type="text" value={imgObj.buttonText || ''} onChange={(e) => updateSlideProp(imgObj.id, 'buttonText', e.target.value)} className="w-full text-xs border-gray-300 rounded p-1.5 border" placeholder="Comprar ahora"/>
                        </div>
                        <div>
                          <label className="block text-[10px] text-gray-500 mb-1">URL Enlace</label>
                          <input type="text" value={imgObj.buttonLink || ''} onChange={(e) => updateSlideProp(imgObj.id, 'buttonLink', e.target.value)} className="w-full text-xs border-gray-300 rounded p-1.5 border" placeholder="https://..."/>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <ColorPickerControl 
                                label="Fondo Botón" 
                                value={imgObj.buttonColor} 
                                onChange={(val) => updateSlideProp(imgObj.id, 'buttonColor', val)} 
                                defaultHex="#3b82f6" 
                              />
                          </div>
                          <div>
                            <ColorPickerControl 
                                label="Texto Botón" 
                                value={imgObj.buttonTextColor} 
                                onChange={(val) => updateSlideProp(imgObj.id, 'buttonTextColor', val)} 
                                defaultHex="#ffffff" 
                              />
                          </div>
                        </div>
                      </div>

                    </div>
                  )}
                </div>
              );
            })}
            
            <button 
              type="button"
              onClick={addImage}
              className="w-full py-2.5 text-xs bg-primary/10 border border-primary/30 text-primary/90 font-bold rounded-xl hover:bg-primary/20 flex items-center justify-center gap-1.5 transition mt-2"
            >
              + Añadir Slide
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'style') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Slides mostrar</label>
            <input type="number" min="1" max="6" value={slidesToShow || 1} onChange={(e) => setProp(props => props.slidesToShow = parseInt(e.target.value))} className="w-full text-sm border-gray-300 rounded p-1.5 border"/>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Slides deslizar</label>
            <input type="number" min="1" max="6" value={slidesToScroll || 1} onChange={(e) => setProp(props => props.slidesToScroll = parseInt(e.target.value))} className="w-full text-sm border-gray-300 rounded p-1.5 border"/>
          </div>
        </div>
        
        <div className="pt-2">
          <label className="block text-xs font-bold text-gray-800 mb-2">Comportamiento</label>
          <div className="space-y-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={dots} onChange={e => setProp(p => p.dots = e.target.checked)} className="rounded text-primary focus:ring-primary" /> 
              Mostrar Puntos de Navegación
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={arrows !== false} onChange={e => setProp(p => p.arrows = e.target.checked)} className="rounded text-primary focus:ring-primary" /> 
              Mostrar Flechas (Siguiente/Atrás)
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={infinite} onChange={e => setProp(p => p.infinite = e.target.checked)} className="rounded text-primary focus:ring-primary" /> 
              Desplazamiento Infinito
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={autoplay} onChange={e => setProp(p => p.autoplay = e.target.checked)} className="rounded text-primary focus:ring-primary" /> 
              Auto-reproducir
            </label>
          </div>
        </div>
        
        {autoplay && (
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Velocidad Auto (ms)</label>
            <input type="number" step="500" value={autoplaySpeed || 3000} onChange={(e) => setProp(props => props.autoplaySpeed = parseInt(e.target.value))} className="w-full text-sm border-gray-300 rounded p-1.5 border"/>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Velocidad de Transición (ms)</label>
          <input type="number" step="100" value={speed || 500} onChange={(e) => setProp(props => props.speed = parseInt(e.target.value))} className="w-full text-sm border-gray-300 rounded p-1.5 border"/>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Alto Fijo (Recomendado)</label>
          <input type="text" value={getResponsiveValue(imageHeight, device) || ''} onChange={(e) => setResponsiveProp(setProp, 'imageHeight', device, e.target.value)} className="w-full text-sm border-gray-300 rounded p-1.5 border" placeholder="ej. 400px o 50vh"/>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Posición de Imagen</label>
          <select value={getResponsiveValue(objectPosition, device) || 'center'} onChange={(e) => setResponsiveProp(setProp, 'objectPosition', device, e.target.value)} className="w-full text-sm border-gray-300 rounded p-1.5 border bg-white">
            <option value="top">Arriba</option>
            <option value="center">Centro</option>
            <option value="bottom">Abajo</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Bordes Redondeados</label>
          <input type="text" value={getResponsiveValue(borderRadius, device) || ''} onChange={(e) => setResponsiveProp(setProp, 'borderRadius', device, e.target.value)} className="w-full text-sm border-gray-300 rounded p-1.5 border" placeholder="ej. 8px"/>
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
    const resMargin = getResponsiveValue(margin, device);
    const fallMTop = resMargin ? resMargin.split(' ')[0] : '0';
    return (
      <div className="space-y-6">
        <div>
          <h4 className="font-bold text-xs text-gray-800 mb-2">Margen (Exterior)</h4>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] text-gray-500">Arriba</label>
              <input type="text" value={getResponsiveValue(marginTop, device) ?? fallMTop} onChange={(e) => setResponsiveProp(setProp, 'marginTop', device, e.target.value)} className="w-full text-xs border-gray-300 rounded p-1 border"/>
            </div>
            <div>
              <label className="block text-[10px] text-gray-500">Abajo</label>
              <input type="text" value={getResponsiveValue(marginBottom, device) ?? '20px'} onChange={(e) => setResponsiveProp(setProp, 'marginBottom', device, e.target.value)} className="w-full text-xs border-gray-300 rounded p-1 border"/>
            </div>
            <div>
              <label className="block text-[10px] text-gray-500">Izquierda</label>
              <input type="text" value={getResponsiveValue(marginLeft, device) ?? '0'} onChange={(e) => setResponsiveProp(setProp, 'marginLeft', device, e.target.value)} className="w-full text-xs border-gray-300 rounded p-1 border"/>
            </div>
            <div>
              <label className="block text-[10px] text-gray-500">Derecha</label>
              <input type="text" value={getResponsiveValue(marginRight, device) ?? '0'} onChange={(e) => setResponsiveProp(setProp, 'marginRight', device, e.target.value)} className="w-full text-xs border-gray-300 rounded p-1 border"/>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-bold text-xs text-gray-800 mb-2">Padding (Interior)</h4>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] text-gray-500">Arriba</label>
              <input type="text" value={getResponsiveValue(paddingTop, device) ?? '0'} onChange={(e) => setResponsiveProp(setProp, 'paddingTop', device, e.target.value)} className="w-full text-xs border-gray-300 rounded p-1 border"/>
            </div>
            <div>
              <label className="block text-[10px] text-gray-500">Abajo</label>
              <input type="text" value={getResponsiveValue(paddingBottom, device) ?? '0'} onChange={(e) => setResponsiveProp(setProp, 'paddingBottom', device, e.target.value)} className="w-full text-xs border-gray-300 rounded p-1 border"/>
            </div>
            <div>
              <label className="block text-[10px] text-gray-500">Izquierda</label>
              <input type="text" value={getResponsiveValue(paddingLeft, device) ?? '0'} onChange={(e) => setResponsiveProp(setProp, 'paddingLeft', device, e.target.value)} className="w-full text-xs border-gray-300 rounded p-1 border"/>
            </div>
            <div>
              <label className="block text-[10px] text-gray-500">Derecha</label>
              <input type="text" value={getResponsiveValue(paddingRight, device) ?? '0'} onChange={(e) => setResponsiveProp(setProp, 'paddingRight', device, e.target.value)} className="w-full text-xs border-gray-300 rounded p-1 border"/>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export const CarouselComponent = ({ 
  images, dots, arrows, infinite, speed, slidesToShow, slidesToScroll, autoplay, autoplaySpeed, 
  margin, marginTop, marginRight, marginBottom, marginLeft,
  paddingTop, paddingRight, paddingBottom, paddingLeft,
  imageHeight, objectPosition, borderRadius, boxShadow, activeSlideIndex 
}) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const device = useDevice();
  const { connectors: { connect, drag }, hasSelectedNode } = useNode((node) => ({
    hasSelectedNode: node.events.selected,
  }));
  const sliderRef = React.useRef(null);

  React.useEffect(() => {
    if (activeSlideIndex !== undefined && sliderRef.current) {
      sliderRef.current.slickGoTo(activeSlideIndex);
    }
  }, [activeSlideIndex]);

  const CustomPrevArrow = (props) => {
    const { className, style, onClick } = props;
    return (
      <button 
        type="button" 
        onClick={onClick} 
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 flex items-center justify-center bg-black/30 hover:bg-black/60 text-white rounded-full transition-all cursor-pointer backdrop-blur-sm"
        style={{ display: onClick === null ? 'none' : 'flex' }}
      >
        <FiChevronLeft size={24} className="ml-[-2px]" />
      </button>
    );
  };

  const CustomNextArrow = (props) => {
    const { className, style, onClick } = props;
    return (
      <button 
        type="button" 
        onClick={onClick} 
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 flex items-center justify-center bg-black/30 hover:bg-black/60 text-white rounded-full transition-all cursor-pointer backdrop-blur-sm"
        style={{ display: onClick === null ? 'none' : 'flex' }}
      >
        <FiChevronRight size={24} className="mr-[-2px]" />
      </button>
    );
  };

  const settings = {
    dots,
    infinite,
    speed,
    slidesToShow,
    slidesToScroll,
    autoplay: enabled ? false : autoplay,
    autoplaySpeed,
    arrows: arrows !== false,
    prevArrow: <CustomPrevArrow />,
    nextArrow: <CustomNextArrow />
  };

  const currentMarginTop = getResponsiveValue(marginTop, device);
  const currentMarginRight = getResponsiveValue(marginRight, device) || '0';
  const currentMarginBottom = getResponsiveValue(marginBottom, device) || '0';
  const currentMarginLeft = getResponsiveValue(marginLeft, device) || '0';
  const legacyMargin = getResponsiveValue(margin, device) || '0 0 20px 0';
  
  const computedMargin = currentMarginTop !== undefined 
    ? `${currentMarginTop} ${currentMarginRight} ${currentMarginBottom} ${currentMarginLeft}` 
    : legacyMargin;
    
  const computedPadding = `${getResponsiveValue(paddingTop, device) || '0'} ${getResponsiveValue(paddingRight, device) || '0'} ${getResponsiveValue(paddingBottom, device) || '0'} ${getResponsiveValue(paddingLeft, device) || '0'}`;
  
  const currentBorderRadius = getResponsiveValue(borderRadius, device);
  const currentImageHeight = getResponsiveValue(imageHeight, device) || '400px';
  const currentObjectPosition = getResponsiveValue(objectPosition, device) || 'center';

  const shadowClass = boxShadow && boxShadow.startsWith('shadow') ? boxShadow : '';
  const customShadowStyle = boxShadow && !boxShadow.startsWith('shadow') ? boxShadow : undefined;

  const hexToRgba = (hex, alpha) => {
    if (!hex) return `rgba(0,0,0,${alpha})`;
    if (hex.startsWith('rgba')) return hex.replace(/[\d.]+\)$/g, `${alpha})`);
    if (hex.startsWith('rgb')) return hex.replace(')', `, ${alpha})`).replace('rgb', 'rgba');
    let r = 0, g = 0, b = 0;
    if (hex.length === 4) {
      r = parseInt(hex[1] + hex[1], 16); g = parseInt(hex[2] + hex[2], 16); b = parseInt(hex[3] + hex[3], 16);
    } else if (hex.length === 7) {
      r = parseInt(hex.substring(1, 3), 16); g = parseInt(hex.substring(3, 5), 16); b = parseInt(hex.substring(5, 7), 16);
    }
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  return (
    <div 
      ref={(ref) => connect(drag(ref))}
      style={{ margin: computedMargin, padding: computedPadding, borderRadius: currentBorderRadius, boxShadow: customShadowStyle }}
      className={`relative w-full min-w-0 block transition-all duration-200 ${shadowClass} ${hasSelectedNode ? 'ring-2 ring-primary ring-inset z-10' : (enabled ? 'hover:ring-1 hover:ring-primary/50' : '')}`}
    >
      {images && images.length > 0 ? (
        <div className="w-full block min-w-0" style={{ borderRadius: currentBorderRadius, overflow: 'hidden' }}>
          <Slider ref={sliderRef} {...settings} className="w-full">
            {images.map((img, index) => {
              const url = typeof img === 'string' ? img : img.url;
              const id = typeof img === 'string' ? index : img.id;
              
              // Overlay setup
              let overlayBg = 'transparent';
              if (img.overlayType === 'color') {
                overlayBg = hexToRgba(img.overlayColor || '#000000', img.overlayOpacity ?? 0.5);
              } else if (img.overlayType === 'gradient') {
                const op = img.overlayOpacity ?? 0.5;
                const c1 = hexToRgba(img.overlayGradientColor1 || 'var(--primary)', op);
                const c2 = hexToRgba(img.overlayGradientColor2 || '#9333ea', op);
                const type = img.overlayGradientType || 'linear-right';
                if (type === 'linear-right') overlayBg = `linear-gradient(90deg, ${c1}, ${c2})`;
                else if (type === 'linear-bottom') overlayBg = `linear-gradient(180deg, ${c1}, ${c2})`;
                else if (type === 'linear-bottom-right') overlayBg = `linear-gradient(135deg, ${c1}, ${c2})`;
                else if (type === 'radial') overlayBg = `radial-gradient(circle, ${c1}, ${c2})`;
              }

              // Text alignments
              const alignJustify = img.verticalAlign || 'center';
              const alignItem = img.textAlign === 'left' ? 'flex-start' : img.textAlign === 'right' ? 'flex-end' : 'center';

              return (
                <div key={id} className="outline-none w-full relative">
                  <img 
                    src={url} 
                    alt={img.title || `Slide ${index + 1}`} 
                    className="w-full object-cover" 
                    style={{ 
                      borderRadius: currentBorderRadius, 
                      display: 'block', 
                      height: currentImageHeight && currentImageHeight !== 'auto' ? currentImageHeight : '400px',
                      objectPosition: currentObjectPosition
                    }}
                  />
                  
                  {/* Overlay and content layer */}
                  <div 
                    className={`absolute inset-0 flex flex-col py-8 ${arrows !== false ? 'px-16 md:px-24' : 'px-8'}`}
                    style={{ 
                      background: overlayBg,
                      justifyContent: alignJustify,
                      alignItems: alignItem,
                      textAlign: img.textAlign || 'center'
                    }}
                  >
                    {img.title && (
                      <h2 className={`text-3xl md:text-5xl font-bold mb-4 ${img.textShadow !== 'none' ? img.textShadow : ''}`} style={{ color: img.textColor || '#ffffff' }}>
                        {img.title}
                      </h2>
                    )}
                    {img.description && (
                      <p className={`text-lg md:text-xl max-w-2xl mb-6 ${img.textShadow !== 'none' ? img.textShadow : ''}`} style={{ color: img.textColor || '#ffffff' }}>
                        {img.description}
                      </p>
                    )}
                    {img.buttonText && (
                      <a 
                        href={img.buttonLink || '#'}
                        onClick={e => enabled && e.preventDefault()}
                        target={!enabled && img.buttonLink && !img.buttonLink.startsWith('#') ? '_blank' : '_self'}
                        rel="noreferrer"
                        className="inline-block px-8 py-3 rounded-lg font-bold shadow-lg transition-transform hover:scale-105"
                        style={{ backgroundColor: img.buttonColor || 'var(--primary)', color: img.buttonTextColor || '#ffffff' }}
                      >
                        {img.buttonText}
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </Slider>
        </div>
      ) : (
        <div className="bg-gray-100 flex flex-col items-center justify-center text-gray-400 min-h-[250px] w-full" style={{ borderRadius: currentBorderRadius }}>
          <FiImage size={48} className="mb-2 text-gray-300" />
          <p className="text-sm">Añade imágenes al Carrusel</p>
        </div>
      )}
      
      {/* Overlay to allow dragging over the slider in edit mode */}
      {enabled && (
        <div className="absolute inset-0 z-10 cursor-move"></div>
      )}
    </div>
  );
};

CarouselComponent.craft = {
  displayName: 'Carrusel',
  props: {
    images: [
      { 
        id: '1', 
        url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80', 
        title: 'Colección Verano',
        description: 'Descubre las nuevas tendencias.',
        textColor: '#ffffff',
        textAlign: 'center',
        verticalAlign: 'center',
        textShadow: 'drop-shadow-md',
        overlayType: 'color',
        overlayColor: '#000000',
        overlayOpacity: 0.3,
        buttonText: 'Ver Ahora',
        buttonLink: '#',
        buttonColor: 'var(--primary)',
        buttonTextColor: '#ffffff'
      },
      { 
        id: '2', 
        url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80',
        overlayType: 'none',
        title: '',
        description: ''
      }
    ],
    dots: true,
    arrows: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    margin: { desktop: '0 0 20px 0', tablet: '0 0 20px 0', mobile: '0 0 20px 0' },
    marginTop: { desktop: '0', tablet: '0', mobile: '0' },
    marginBottom: { desktop: '20px', tablet: '20px', mobile: '20px' },
    marginLeft: { desktop: '0', tablet: '0', mobile: '0' },
    marginRight: { desktop: '0', tablet: '0', mobile: '0' },
    paddingTop: { desktop: '0', tablet: '0', mobile: '0' },
    paddingBottom: { desktop: '0', tablet: '0', mobile: '0' },
    paddingLeft: { desktop: '0', tablet: '0', mobile: '0' },
    paddingRight: { desktop: '0', tablet: '0', mobile: '0' },
    imageHeight: { desktop: '400px', tablet: '400px', mobile: '300px' },
    objectPosition: { desktop: 'center', tablet: 'center', mobile: 'center' },
    borderRadius: { desktop: '8px', tablet: '8px', mobile: '8px' },
    boxShadow: '',
    activeSlideIndex: 0
  },
  related: {
    settings: CarouselSettings
  }
};
