import React from 'react';

const EditorProperties = ({ layout, setLayout, selectedId }) => {
  if (!selectedId) {
    return (
      <div className="w-72 bg-white border-l border-gray-200 h-full p-4 flex flex-col">
        <h3 className="font-bold text-lg mb-4 text-gray-800">Propiedades</h3>
        <p className="text-sm text-gray-500">Selecciona un elemento para editar sus propiedades.</p>
      </div>
    );
  }

  const selectedItemIndex = layout.findIndex(item => item.id === selectedId);
  const selectedItem = layout[selectedItemIndex];

  if (!selectedItem) return null;

  const handleStyleChange = (key, value) => {
    const newLayout = [...layout];
    newLayout[selectedItemIndex] = {
      ...selectedItem,
      styles: {
        ...selectedItem.styles,
        [key]: value
      }
    };
    setLayout(newLayout);
  };

  const handleContentChange = (value) => {
    const newLayout = [...layout];
    newLayout[selectedItemIndex] = {
      ...selectedItem,
      content: value
    };
    setLayout(newLayout);
  };

  return (
    <div className="w-72 bg-white border-l border-gray-200 h-full flex flex-col overflow-y-auto">
      <div className="p-4 border-b border-gray-100 bg-gray-50">
        <h3 className="font-bold text-gray-800 capitalize">Configurar {selectedItem.type}</h3>
      </div>
      
      <div className="p-4 space-y-4">
        {/* Contenido (si aplica) */}
        {(selectedItem.type === 'text' || selectedItem.type === 'image') && (
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              {selectedItem.type === 'image' ? 'URL de la imagen' : 'Contenido del texto'}
            </label>
            {selectedItem.type === 'text' ? (
              <textarea 
                value={selectedItem.content}
                onChange={(e) => handleContentChange(e.target.value)}
                className="w-full text-sm border-gray-300 rounded-md shadow-sm p-2 border focus:ring-primary focus:border-primary"
                rows="4"
              />
            ) : (
              <input 
                type="text"
                value={selectedItem.content}
                onChange={(e) => handleContentChange(e.target.value)}
                className="w-full text-sm border-gray-300 rounded-md shadow-sm p-2 border focus:ring-primary focus:border-primary"
              />
            )}
          </div>
        )}

        {/* Estilos comunes */}
        {selectedItem.styles && (
          <div className="pt-4 border-t border-gray-100">
            <h4 className="text-xs font-bold text-gray-500 uppercase mb-3">Estilos</h4>
            
            {/* Iterar sobre estilos básicos conocidos */}
            {Object.keys(selectedItem.styles).map((styleKey) => {
              // Colores
              if (styleKey.toLowerCase().includes('color')) {
                return (
                  <div key={styleKey} className="mb-3">
                    <label className="block text-xs font-medium text-gray-700 mb-1">{styleKey}</label>
                    <div className="flex items-center gap-2">
                      <input 
                        type="color" 
                        value={selectedItem.styles[styleKey]}
                        onChange={(e) => handleStyleChange(styleKey, e.target.value)}
                        className="h-8 w-8 rounded border border-gray-300 p-0"
                      />
                      <input 
                        type="text" 
                        value={selectedItem.styles[styleKey]}
                        onChange={(e) => handleStyleChange(styleKey, e.target.value)}
                        className="flex-1 text-sm border-gray-300 rounded-md shadow-sm p-1.5 border"
                      />
                    </div>
                  </div>
                );
              }
              
              // Alineación de texto
              if (styleKey === 'textAlign') {
                return (
                  <div key={styleKey} className="mb-3">
                    <label className="block text-xs font-medium text-gray-700 mb-1">{styleKey}</label>
                    <select 
                      value={selectedItem.styles[styleKey]}
                      onChange={(e) => handleStyleChange(styleKey, e.target.value)}
                      className="w-full text-sm border-gray-300 rounded-md shadow-sm p-1.5 border"
                    >
                      <option value="left">Izquierda</option>
                      <option value="center">Centro</option>
                      <option value="right">Derecha</option>
                      <option value="justify">Justificado</option>
                    </select>
                  </div>
                );
              }

              // Todo lo demás (inputs de texto simples para medidas)
              return (
                <div key={styleKey} className="mb-3">
                  <label className="block text-xs font-medium text-gray-700 mb-1">{styleKey}</label>
                  <input 
                    type="text" 
                    value={selectedItem.styles[styleKey]}
                    onChange={(e) => handleStyleChange(styleKey, e.target.value)}
                    className="w-full text-sm border-gray-300 rounded-md shadow-sm p-1.5 border"
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default EditorProperties;
