import React, { useState } from 'react';
import { useNode, useEditor } from '@craftjs/core';
import { FiMenu, FiX, FiChevronRight, FiPlus, FiTrash2, FiLink, FiLayers, FiExternalLink, FiSmartphone } from 'react-icons/fi';
import { ImageInputPicker } from '../../media/ImageInputPicker';
import { useDevice } from '../../../context/DeviceContext';
import { ColorPickerControl } from '../settings/ColorPickerControl';

export const NavbarSettings = ({ activeTab }) => {
  const { 
    logoText, 
    logoUrl, 
    links, 
    backgroundColor, 
    textColor, 
    showButton,
    buttonText,
    buttonType,
    buttonTarget,
    buttonBgColor,
    buttonTextColor,
    sticky,
    actions: { setProp } 
  } = useNode(node => ({
    logoText: node.data.props.logoText,
    logoUrl: node.data.props.logoUrl,
    links: node.data.props.links,
    backgroundColor: node.data.props.backgroundColor,
    textColor: node.data.props.textColor,
    showButton: node.data.props.showButton,
    buttonText: node.data.props.buttonText,
    buttonType: node.data.props.buttonType,
    buttonTarget: node.data.props.buttonTarget,
    buttonBgColor: node.data.props.buttonBgColor,
    buttonTextColor: node.data.props.buttonTextColor,
    sticky: node.data.props.sticky,
  }));

  const addLink = () => {
    setProp(props => {
      props.links.push({ id: Date.now().toString(), label: 'Nuevo Enlace', type: 'url', target: '' });
    });
  };

  const removeLink = (id) => {
    setProp(props => {
      props.links = props.links.filter(l => l.id !== id);
    });
  };

  const updateLink = (id, field, value) => {
    setProp(props => {
      const link = props.links.find(l => l.id === id);
      if (link) link[field] = value;
    });
  };

  const { nodes } = useEditor((state) => ({ nodes: state.nodes }));
  const { id: currentNodeId } = useNode((node) => ({ id: node.id }));

  const pageElements = Object.values(nodes).filter(n => 
    n.id !== 'ROOT' && n.id !== currentNodeId
  ).map(n => {
    const isContainer = n.data.name === 'Container';
    const fallbackId = isContainer ? `seccion-${n.id}` : `elemento-${n.id}`;
    const id = (n.data.props && n.data.props.htmlId) ? n.data.props.htmlId : fallbackId;
    
    let label = n.data.displayName || n.data.name || 'Elemento';
    if (n.data.props && n.data.props.text) {
       label += `: ${n.data.props.text.replace(/<[^>]+>/g, '').substring(0, 20)}...`;
    } else if (n.data.props && n.data.props.htmlId) {
       label += ` (${n.data.props.htmlId})`;
    } else {
       label += ` ${n.id.substring(0, 4)}`;
    }
    return { id, label };
  });

  if (activeTab === 'content') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-800 mb-1">Texto del Logo</label>
          <input 
            type="text" 
            value={logoText || ''} 
            onChange={(e) => setProp(props => props.logoText = e.target.value)} 
            className="w-full text-sm border-gray-300 rounded p-1.5 border outline-none focus:border-primary"
            placeholder="MiTienda"
          />
        </div>

        <div>
          <ImageInputPicker 
            label="Imagen del Logo" 
            value={logoUrl || ''} 
            onChange={(url) => setProp(props => props.logoUrl = url)}
            helperText="Si subes o seleccionas una imagen de logo, reemplazará al texto del logo en el navbar y se guardará en tu galería."
            category="logo"
            placeholder="https://..."
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-xs font-bold text-gray-800">Enlaces del Menú</label>
            <span className="text-[10px] text-primary bg-primary/10 px-2 py-0.5 rounded font-semibold">
              Responsive (Móvil y Desktop)
            </span>
          </div>
          
          <div className="space-y-2 max-h-64 overflow-y-auto p-1 custom-scrollbar">
            {links && links.map(link => (
              <div key={link.id} className="p-2.5 bg-gray-50 border border-gray-200 rounded-lg relative flex flex-col gap-2 shadow-sm">
                <button 
                  onClick={() => removeLink(link.id)}
                  className="absolute top-2 right-2 text-gray-400 hover:text-red-600 p-1 transition"
                  title="Eliminar enlace"
                >
                  <FiTrash2 size={13} />
                </button>
                
                <div>
                  <label className="text-[10px] text-gray-500 uppercase font-semibold">Texto del Enlace</label>
                  <input 
                    type="text" 
                    value={link.label} 
                    onChange={(e) => updateLink(link.id, 'label', e.target.value)} 
                    className="w-full text-xs border-gray-300 rounded p-1.5 border outline-none focus:border-primary bg-white"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-gray-500 uppercase font-semibold">
                    {link.type === 'element' ? 'Seleccionar Destino Interno' : 'Dirección Web (URL)'}
                  </label>
                  <select 
                    value={link.type} 
                    onChange={(e) => updateLink(link.id, 'type', e.target.value)} 
                    className="w-full text-xs border-gray-300 rounded p-1 border outline-none bg-white focus:border-primary mb-1.5"
                  >
                    <option value="url">Enlace Web Externo</option>
                    <option value="element">Ir a Sección del Catálogo</option>
                  </select>

                  {link.type === 'element' ? (
                    <select
                      value={link.target}
                      onChange={(e) => updateLink(link.id, 'target', e.target.value)}
                      className="w-full text-xs border-gray-300 rounded p-1.5 border outline-none focus:border-primary bg-white"
                    >
                      <option value="">-- Selecciona un elemento --</option>
                      {pageElements.map(el => (
                        <option key={el.id} value={el.id}>{el.label}</option>
                      ))}
                    </select>
                  ) : (
                    <input 
                      type="text" 
                      value={link.target} 
                      onChange={(e) => updateLink(link.id, 'target', e.target.value)} 
                      className="w-full text-xs border-gray-300 rounded p-1.5 border outline-none focus:border-primary bg-white"
                      placeholder="https://..."
                    />
                  )}
                </div>
              </div>
            ))}
            
            <button 
              onClick={addLink}
              className="w-full py-2 text-xs bg-primary/10 text-primary font-semibold rounded-lg hover:bg-primary/20 flex items-center justify-center gap-1.5 border border-primary/30 transition"
            >
              <FiPlus size={14} /> Añadir Enlace
            </button>
          </div>
        </div>

        {/* Botón de Acción Destacado */}
        <div className="pt-2 border-t border-gray-200">
          {/* Info móvil */}
          <div className="mb-3 bg-primary/10 border border-primary/30 rounded-lg p-2.5 flex items-start gap-2">
            <span className="text-primary mt-0.5"><FiSmartphone size={16} /></span>
            <div>
              <p className="text-[11px] font-bold text-primary leading-tight">Móvil: Solo hamburguesa</p>
              <p className="text-[10px] text-primary mt-0.5 leading-snug">
                En móvil solo aparece el icono ☰. El carrito es flotante y no necesita botón aquí.
              </p>
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer mb-2">
            <input 
              type="checkbox" 
              checked={showButton || false} 
              onChange={(e) => setProp(props => props.showButton = e.target.checked)} 
              className="rounded text-primary focus:ring-primary h-4 w-4"
            />
            <span className="text-xs font-bold text-gray-800">Botón de Acción en Desktop (CTA)</span>
          </label>

          {showButton && (
            <div className="space-y-2 p-2.5 bg-gray-50 rounded-lg border border-gray-200">
              <div>
                <label className="text-[10px] text-gray-500 uppercase font-semibold">Texto del Botón</label>
                <input 
                  type="text" 
                  value={buttonText || ''} 
                  onChange={(e) => setProp(props => props.buttonText = e.target.value)} 
                  className="w-full text-xs border-gray-300 rounded p-1.5 border outline-none focus:border-primary bg-white"
                  placeholder="Ej. Contactar / Carrito"
                />
              </div>

              <div>
                <label className="text-[10px] text-gray-500 uppercase font-semibold">Tipo de Destino</label>
                <select 
                  value={buttonType || 'url'} 
                  onChange={(e) => setProp(props => props.buttonType = e.target.value)} 
                  className="w-full text-xs border-gray-300 rounded p-1 border outline-none bg-white focus:border-primary mb-1.5"
                >
                  <option value="url">Enlace Web / WhatsApp</option>
                  <option value="element">Ir a Sección del Catálogo</option>
                </select>

                {buttonType === 'element' ? (
                  <select
                    value={buttonTarget || ''}
                    onChange={(e) => setProp(props => props.buttonTarget = e.target.value)}
                    className="w-full text-xs border-gray-300 rounded p-1.5 border outline-none focus:border-primary bg-white"
                  >
                    <option value="">-- Selecciona un elemento --</option>
                    {pageElements.map(el => (
                      <option key={el.id} value={el.id}>{el.label}</option>
                    ))}
                  </select>
                ) : (
                  <input 
                    type="text" 
                    value={buttonTarget || ''} 
                    onChange={(e) => setProp(props => props.buttonTarget = e.target.value)} 
                    className="w-full text-xs border-gray-300 rounded p-1.5 border outline-none focus:border-primary bg-white"
                    placeholder="https://wa.me/... o https://..."
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (activeTab === 'style') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-800 mb-2">Colores del Navbar</label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-gray-600 mb-1">Color Fondo</label>
              <div className="flex items-center gap-2">
                <ColorPickerControl value={backgroundColor} onChange={(val) => setProp(props => props.backgroundColor = val)} defaultHex={'#ffffff'} />
                <span className="text-xs text-gray-500">{backgroundColor || '#ffffff'}</span>
              </div>
            </div>
            <div>
              <label className="block text-[11px] text-gray-600 mb-1">Color Texto / Íconos</label>
              <div className="flex items-center gap-2">
                <ColorPickerControl value={textColor} onChange={(val) => setProp(props => props.textColor = val)} defaultHex={'var(--text)'} />
                <span className="text-xs text-gray-500">{textColor || 'var(--text)'}</span>
              </div>
            </div>
          </div>
        </div>

        {showButton && (
          <div className="pt-3 border-t border-gray-200">
            <label className="block text-xs font-bold text-gray-800 mb-2">Colores del Botón</label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-gray-600 mb-1">Fondo Botón</label>
                <div className="flex items-center gap-2">
                  <ColorPickerControl value={buttonBgColor} onChange={(val) => setProp(props => props.buttonBgColor = val)} defaultHex={'var(--primary)'} />
                  <span className="text-xs text-gray-500">{buttonBgColor || 'var(--primary)'}</span>
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-gray-600 mb-1">Texto Botón</label>
                <div className="flex items-center gap-2">
                  <ColorPickerControl value={buttonTextColor} onChange={(val) => setProp(props => props.buttonTextColor = val)} defaultHex={'#ffffff'} />
                  <span className="text-xs text-gray-500">{buttonTextColor || '#ffffff'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-gray-200">
          <label className="flex items-center gap-2 cursor-pointer">
            <input 
              type="checkbox" 
              checked={sticky || false} 
              onChange={(e) => setProp(props => props.sticky = e.target.checked)} 
              className="rounded text-primary focus:ring-primary h-4 w-4"
            />
            <span className="text-xs font-bold text-gray-800">Fijar al Desplazar (Sticky Header)</span>
          </label>
          <p className="text-[10px] text-gray-500 mt-1">El menú permanecerá visible arriba mientras el usuario navega por la página.</p>
        </div>
      </div>
    );
  }

  return null;
};

export const NavbarComponent = ({ 
  logoText = 'MiTienda', 
  logoUrl = '', 
  links = [], 
  backgroundColor = '#ffffff', 
  textColor = 'var(--text)',
  showButton = false,
  buttonText = 'Contactar',
  buttonType = 'url',
  buttonTarget = '',
  buttonBgColor = 'var(--primary)',
  buttonTextColor = '#ffffff',
  sticky = false
}) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { connectors: { connect, drag }, hasSelectedNode } = useNode((node) => ({
    hasSelectedNode: node.events.selected,
  }));
  const editorDevice = useDevice(); // 'desktop' | 'tablet' | 'mobile'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // En el editor usamos el device del contexto; fuera del editor siempre 'desktop' (CSS se encarga)
  // isEditorMobile = true cuando el editor simula pantalla pequeña
  const isEditorMobile = enabled && (editorDevice === 'mobile');
  const isEditorDesktop = !enabled || (editorDevice === 'desktop' || editorDevice === 'tablet');

  const handleClick = (e, link) => {
    if (enabled) {
      e.preventDefault();
      return;
    }

    if (link.type === 'element') {
      e.preventDefault();
      const targetStr = link.target || '';
      const targetId = targetStr.replace('#', '');
      if (targetId) {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          console.warn(`Elemento con ID ${targetId} no encontrado en la página`);
        }
      }
    }
  };

  const handleButtonClick = (e) => {
    if (enabled) {
      e.preventDefault();
      return;
    }
    if (buttonType === 'element') {
      e.preventDefault();
      const targetId = (buttonTarget || '').replace('#', '');
      if (targetId) {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const getHref = (type, target) => {
    if (!target) return '#';
    if (type === 'element') {
      return `#${target.replace('#', '')}`;
    }
    if (type === 'url') {
      if (target.startsWith('http') || target.startsWith('mailto:') || target.startsWith('tel:') || target.startsWith('/') || target.startsWith('#')) {
        return target;
      }
      return `https://${target}`;
    }
    return '#';
  };

  const getTarget = (type, targetUrl) => {
    if (type !== 'url') return '_self';
    if (targetUrl?.startsWith('#') || targetUrl?.startsWith('/')) return '_self';
    return '_blank';
  };

  return (
    <nav 
      ref={(ref) => connect(drag(ref))}
      style={{ backgroundColor, color: textColor }}
      className={`w-full relative transition-all duration-200 z-40 ${sticky ? 'sticky top-0 shadow-sm' : ''} ${hasSelectedNode ? 'ring-2 ring-primary' : (enabled ? 'hover:ring-1 hover:ring-primary/50' : '')}`}
    >
      <div className="w-full px-4 sm:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          
          {/* Logo / Marca */}
          <div className="flex-shrink-0 flex items-center">
            {logoUrl ? (
              <img src={logoUrl} alt={logoText} className="h-9 sm:h-11 w-auto max-w-[140px] object-contain" />
            ) : (
              <span className="font-bold text-xl sm:text-2xl tracking-tight" style={{ color: textColor }}>
                {logoText}
              </span>
            )}
          </div>

          {/* 
            DESKTOP (md+): Links horizontales + botón CTA opcional 
            En editor: visible cuando device es desktop o tablet
            En publicado: visible en pantallas md+ por CSS
          */}
          <div className={`${isEditorMobile ? 'hidden' : enabled ? 'flex' : 'hidden md:flex'} items-center gap-7`}>
            {links && links.map(link => (
              <a
                key={link.id}
                href={getHref(link.type, link.target)}
                onClick={(e) => handleClick(e, link)}
                style={{ color: textColor }}
                className="text-sm font-medium opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
                target={getTarget(link.type, link.target)}
                rel="noreferrer"
              >
                {link.label}
              </a>
            ))}

            {showButton && (
              <a
                href={getHref(buttonType, buttonTarget)}
                onClick={handleButtonClick}
                target={getTarget(buttonType, buttonTarget)}
                rel="noreferrer"
                style={{ backgroundColor: buttonBgColor, color: buttonTextColor }}
                className="inline-flex items-center justify-center px-5 py-2 text-sm font-semibold rounded-lg shadow-sm hover:opacity-90 transition cursor-pointer whitespace-nowrap"
              >
                {buttonText}
              </a>
            )}
          </div>

          {/* 
            MÓVIL (<md): Solo hamburger
            En editor: visible cuando device es mobile
            En publicado: visible en pantallas <md por CSS
          */}
          <div className={`${isEditorDesktop ? 'hidden' : enabled ? 'flex' : 'flex md:hidden'} items-center`}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMobileMenuOpen(!mobileMenuOpen);
              }}
              style={{ color: textColor }}
              className="p-2.5 rounded-xl hover:bg-black/5 active:bg-black/10 focus:outline-none transition-colors"
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
            >
              {mobileMenuOpen ? (
                <FiX size={24} className="transition-transform duration-200" />
              ) : (
                <FiMenu size={24} className="transition-transform duration-200" />
              )}
            </button>
          </div>

        </div>
      </div>

      {/* Dropdown Móvil — visible en editor-mobile o en pantallas <md fuera del editor */}
      {mobileMenuOpen && (
        <div 
          className={`${enabled ? '' : 'md:hidden'} absolute left-0 right-0 border-t z-50 shadow-xl animate-fadeIn`}
          style={{ 
            backgroundColor,
            borderColor: 'rgba(128,128,128,0.12)',
            borderTopWidth: '1px'
          }}
        >
          <div className="px-4 pt-2 pb-5 space-y-0.5">
            {links && links.length > 0 ? (
              links.map(link => (
                <a
                  key={link.id}
                  href={getHref(link.type, link.target)}
                  onClick={(e) => {
                    handleClick(e, link);
                    setMobileMenuOpen(false);
                  }}
                  style={{ color: textColor }}
                  className="flex items-center justify-between px-3 py-3 rounded-xl text-[15px] font-medium hover:bg-black/5 active:bg-black/10 transition-colors cursor-pointer"
                  target={getTarget(link.type, link.target)}
                  rel="noreferrer"
                >
                  <span>{link.label}</span>
                  <FiChevronRight size={16} className="opacity-30 flex-shrink-0" />
                </a>
              ))
            ) : (
              <div className="py-4 px-3 text-sm opacity-50 text-center italic">
                No hay enlaces configurados
              </div>
            )}

            {showButton && (
              <div className="pt-3 mt-1 border-t" style={{ borderColor: 'rgba(128,128,128,0.12)' }}>
                <a
                  href={getHref(buttonType, buttonTarget)}
                  onClick={(e) => {
                    handleButtonClick(e);
                    setMobileMenuOpen(false);
                  }}
                  target={buttonType === 'url' ? '_blank' : '_self'}
                  rel="noreferrer"
                  style={{ backgroundColor: buttonBgColor, color: buttonTextColor }}
                  className="w-full flex items-center justify-center px-4 py-3 text-[15px] font-semibold rounded-xl shadow-sm hover:opacity-90 transition cursor-pointer"
                >
                  {buttonText}
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

NavbarComponent.craft = {
  displayName: 'Menú Navegación',
  props: {
    logoText: 'MiTienda',
    logoUrl: '',
    backgroundColor: '#ffffff',
    textColor: 'var(--text)',
    showButton: false,
    buttonText: 'Contáctanos',
    buttonType: 'url',
    buttonTarget: '#',
    buttonBgColor: 'var(--primary)',
    buttonTextColor: '#ffffff',
    sticky: false,
    links: [
      { id: '1', label: 'Inicio', type: 'element', target: 'inicio' },
      { id: '2', label: 'Productos', type: 'element', target: 'productos' },
      { id: '3', label: 'Ofertas', type: 'element', target: 'ofertas' },
      { id: '4', label: 'Contacto', type: 'element', target: 'contacto' }
    ]
  },
  related: {
    settings: NavbarSettings
  }
};
