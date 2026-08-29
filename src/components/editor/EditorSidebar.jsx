import React from 'react';
import { useDrag } from 'react-dnd';
import { ItemTypes, WidgetRegistry } from './WidgetRegistry';
import { FaFont, FaImage, FaArrowsAltV, FaTh } from 'react-icons/fa';

const icons = {
  FaFont: <FaFont />,
  FaImage: <FaImage />,
  FaArrowsAltV: <FaArrowsAltV />,
  FaTh: <FaTh />
};

const DraggableWidget = ({ widgetType }) => {
  const widget = WidgetRegistry[widgetType];
  
  const [{ isDragging }, drag] = useDrag(() => ({
    type: ItemTypes.WIDGET,
    item: { type: widgetType },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging()
    })
  }));

  return (
    <div
      ref={drag}
      className={`p-3 mb-2 bg-gray-50 border border-gray-200 rounded cursor-grab flex items-center gap-3 hover:bg-gray-100 ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      <span className="text-gray-500">{icons[widget.icon]}</span>
      <span className="text-sm font-medium">{widget.label}</span>
    </div>
  );
};

const EditorSidebar = () => {
  return (
    <div className="w-64 bg-white border-r border-gray-200 h-full p-4 flex flex-col overflow-y-auto">
      <h3 className="font-bold text-lg mb-4 text-gray-800">Elementos</h3>
      <div className="flex-1">
        {Object.keys(WidgetRegistry).map((key) => (
          <DraggableWidget key={key} widgetType={key} />
        ))}
      </div>
    </div>
  );
};

export default EditorSidebar;
