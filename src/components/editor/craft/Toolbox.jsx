import React, { useState } from 'react';
import { useEditor, Element } from '@craftjs/core';
import { Container } from './Container';
import { TextComponent } from './TextComponent';
import { ButtonComponent } from './ButtonComponent';
import { ImageComponent } from './ImageComponent';
import { ProductGridComponent } from './ProductGridComponent';
import { HeadingComponent } from './HeadingComponent';
import { DividerComponent } from './DividerComponent';
import { SpacerComponent } from './SpacerComponent';
import { VideoComponent } from './VideoComponent';
import { AccordionComponent } from './AccordionComponent';
import { MapComponent } from './MapComponent';
import { CarouselComponent } from './CarouselComponent';
import { CheckoutComponent } from './CheckoutComponent';
import { PricingTableComponent } from './PricingTableComponent';
import { CountdownComponent } from './CountdownComponent';
import { LottieComponent } from './LottieComponent';
import { NavbarComponent } from './NavbarComponent';
import { IconComponent } from './IconComponent';
import { GridComponent } from './GridComponent';
import { SocialWidgetComponent } from './SocialWidgetComponent';
import { FiLayout, FiType, FiShoppingBag, FiImage, FiGrid, FiChevronDown, FiChevronRight, FiMinus, FiMaximize2, FiVideo, FiList, FiMapPin, FiSliders, FiShoppingCart, FiDollarSign, FiClock, FiPlayCircle, FiMenu, FiSmile, FiColumns, FiShare2 } from 'react-icons/fi';

const Accordion = ({ title, icon, children, defaultOpen = true }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-100 last:border-b-0">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-3 text-xs font-bold text-gray-700 bg-gray-50 hover:bg-gray-100 transition"
      >
        <div className="flex items-center gap-2">
          {icon}
          {title}
        </div>
        {isOpen ? <FiChevronDown size={14} /> : <FiChevronRight size={14} />}
      </button>
      {isOpen && (
        <div className="p-3 grid grid-cols-2 gap-2 bg-white">
          {children}
        </div>
      )}
    </div>
  );
};

export const Toolbox = () => {
  const { connectors: { create } } = useEditor();

  const ToolboxItem = ({ title, icon, createNode }) => (
    <button 
      ref={ref => create(ref, createNode)}
      className="flex flex-col items-center justify-center p-3 gap-2 border border-gray-200 rounded-md bg-white hover:border-primary hover:shadow-md transition cursor-grab"
    >
      <div className="text-gray-500">{icon}</div>
      <span className="text-[10px] font-medium text-gray-700 text-center leading-tight">{title}</span>
    </button>
  );

  return (
    <div className="w-72 bg-white border-r border-gray-200 h-full flex flex-col shrink-0 z-10 shadow-lg">
      
      <div className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="flex flex-col">
            
            <Accordion title="Estructura (Layout)" icon={<FiLayout size={14} />}>
              <ToolboxItem 
                title="Menú (Navbar)" 
                icon={<FiMenu size={20} />} 
                createNode={<NavbarComponent />} 
              />
              <ToolboxItem 
                title="Sección" 
                icon={<FiLayout size={20} />} 
                createNode={<Element is={Container} canvas padding="40px" background="#ffffff" width="100%" display="flex" flexDirection="column" />} 
              />
              <ToolboxItem 
                title="Columnas (Grid)" 
                icon={<FiColumns size={20} />} 
                createNode={<Element is={GridComponent} canvas colsDesktop={3} colsTablet={2} colsMobile={1} gap={16} padding="10px" />} 
              />
              <ToolboxItem 
                title="Contenedor" 
                icon={<FiGrid size={20} />} 
                createNode={<Element is={Container} canvas padding="20px" background="transparent" width="100%" />} 
              />
              <ToolboxItem 
                title="Separador" 
                icon={<FiMinus size={20} />} 
                createNode={<DividerComponent />} 
              />
              <ToolboxItem 
                title="Espaciador" 
                icon={<FiMaximize2 size={20} />} 
                createNode={<SpacerComponent />} 
              />
            </Accordion>

            <Accordion title="Contenido Base" icon={<FiType size={14} />}>
              <ToolboxItem 
                title="Encabezado" 
                icon={<FiType size={20} />} 
                createNode={<HeadingComponent />} 
              />
              <ToolboxItem 
                title="Texto" 
                icon={<FiType size={20} />} 
                createNode={<TextComponent text="<p>Añade tu texto descriptivo aquí.</p>" />} 
              />
              <ToolboxItem 
                title="Botón" 
                icon={<FiType size={20} />} 
                createNode={<ButtonComponent />} 
              />
              <ToolboxItem 
                title="Ícono" 
                icon={<FiSmile size={20} />} 
                createNode={<IconComponent />} 
              />
              <ToolboxItem 
                title="Redes" 
                icon={<FiShare2 size={20} />} 
                createNode={<SocialWidgetComponent />} 
              />
            </Accordion>

            <Accordion title="Multimedia" icon={<FiImage size={14} />}>
              <ToolboxItem 
                title="Imagen" 
                icon={<FiImage size={20} />} 
                createNode={<ImageComponent />} 
              />
              <ToolboxItem 
                title="Video" 
                icon={<FiVideo size={20} />} 
                createNode={<VideoComponent />} 
              />
              <ToolboxItem 
                title="Carrusel" 
                icon={<FiSliders size={20} />} 
                createNode={<CarouselComponent />} 
              />
              <ToolboxItem 
                title="Mapa" 
                icon={<FiMapPin size={20} />} 
                createNode={<MapComponent />} 
              />
            </Accordion>

            <Accordion title="Avanzados" icon={<FiList size={14} />}>
              <ToolboxItem 
                title="Acordeón" 
                icon={<FiList size={20} />} 
                createNode={<AccordionComponent />} 
              />
            </Accordion>

            <Accordion title="Marketing" icon={<FiShoppingBag size={14} />}>
              <ToolboxItem 
                title="Contador" 
                icon={<FiClock size={20} />} 
                createNode={<CountdownComponent />} 
              />
              <ToolboxItem 
                title="Lottie" 
                icon={<FiPlayCircle size={20} />} 
                createNode={<LottieComponent />} 
              />
            </Accordion>

            <Accordion title="E-commerce" icon={<FiShoppingBag size={14} />}>
              <ToolboxItem 
                title="Grid Productos" 
                icon={<FiGrid size={20} />} 
                createNode={<ProductGridComponent />} 
              />
              <ToolboxItem 
                title="Checkout" 
                icon={<FiShoppingCart size={20} />} 
                createNode={<CheckoutComponent />} 
              />
              <ToolboxItem 
                title="Tabla de Precios" 
                icon={<FiDollarSign size={20} />} 
                createNode={<PricingTableComponent />} 
              />
            </Accordion>

          </div>
      </div>
    </div>
  );
};
