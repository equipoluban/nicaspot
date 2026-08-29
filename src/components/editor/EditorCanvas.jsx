import React from 'react';
import { useDrop } from 'react-dnd';
import { ItemTypes, WidgetRegistry } from './WidgetRegistry';
import { v4 as uuidv4 } from 'uuid';
import { FaTrash, FaArrowsAlt } from 'react-icons/fa';

// Componentes Renderizadores
const TextRenderer = ({ item, isSelected }) => {
  return (
    <div style={item.styles}>
      {item.content}
    </div>
  );
};

const ImageRenderer = ({ item, isSelected }) => {
  return (
    <div style={{ padding: item.styles.padding, margin: item.styles.margin }}>
      <img src={item.content} alt="Widget" style={{ width: item.styles.width, height: item.styles.height, borderRadius: item.styles.borderRadius, objectFit: item.styles.objectFit }} />
    </div>
  );
};

const SpacerRenderer = ({ item, isSelected }) => {
  return (
    <div style={{ height: item.styles.height, width: item.styles.width }}></div>
  );
};

const ProductGridRenderer = ({ item, isSelected }) => {
  return (
    <div style={{ padding: item.styles.padding }} className="text-center bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center h-48">
      <h4 className="text-gray-500 font-medium">Cuadrícula de Productos</h4>
      <p className="text-xs text-gray-400 mt-2">Los productos se cargarán dinámicamente aquí.</p>
    </div>
  );
};

const RenderWidget = ({ item, isSelected }) => {
  switch (item.type) {
    case 'text': return <TextRenderer item={item} isSelected={isSelected} />;
    case 'image': return <ImageRenderer item={item} isSelected={isSelected} />;
    case 'spacer': return <SpacerRenderer item={item} isSelected={isSelected} />;
    case 'productGrid': return <ProductGridRenderer item={item} isSelected={isSelected} />;
    default: return <div>Unknown Widget</div>;
  }
};

const EditorCanvas = ({ layout, setLayout, selectedId, setSelectedId }) => {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: ItemTypes.WIDGET,
    drop: (item, monitor) => {
      // Create a new instance of the widget
      const widgetDef = WidgetRegistry[item.type];
      const newWidget = {
        id: uuidv4(),
        type: item.type,
        content: widgetDef.defaultContent || '',
        styles: { ...widgetDef.defaultStyles }
      };
      setLayout((prev) => [...prev, newWidget]);
      setSelectedId(newWidget.id);
    },
    collect: (monitor) => ({
      isOver: !!monitor.isOver()
    })
  }));

  const removeWidget = (e, id) => {
    e.stopPropagation();
    setLayout((prev) => prev.filter(w => w.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  return (
    <div className="flex-1 bg-gray-100 p-8 overflow-y-auto">
      <div 
        ref={drop} 
        className={`max-w-4xl mx-auto bg-white min-h-[800px] shadow-sm rounded-md border-2 transition-colors ${isOver ? 'border-primary/80 bg-primary/10' : 'border-transparent'}`}
        onClick={() => setSelectedId(null)}
      >
        {layout.length === 0 && !isOver && (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 pt-32">
            <p>Arrastra elementos aquí para comenzar a diseñar</p>
          </div>
        )}
        
        {layout.map((item) => (
          <div 
            key={item.id}
            className={`relative group cursor-pointer ${selectedId === item.id ? 'ring-2 ring-primary' : 'hover:ring-1 hover:ring-gray-300'}`}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedId(item.id);
            }}
          >
            {/* Controles flotantes */}
            {(selectedId === item.id || true) && (
              <div className={`absolute top-0 right-0 -mt-3 -mr-3 flex gap-1 z-10 ${selectedId === item.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} transition-opacity`}>
                <button 
                  onClick={(e) => removeWidget(e, item.id)}
                  className="bg-red-500 text-white p-2 rounded-full shadow hover:bg-red-600 flex items-center justify-center"
                  title="Eliminar"
                >
                  <FaTrash size={12} />
                </button>
              </div>
            )}
            
            <RenderWidget item={item} isSelected={selectedId === item.id} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default EditorCanvas;
