import React, { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db, storage } from '../services/firebase'; // Importa storage para Firebase Storage
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import Swal from 'sweetalert2';
import { AiOutlineClose } from 'react-icons/ai';
import Portada from '../assets/Portada-ejemplo.png';
import Product from '../assets/product-example.png';

const fonts = [
  'Arial', 'Verdana', 'Times New Roman', 'Georgia', 'Courier New',
  'Trebuchet MS', 'Lucida Console', 'Impact', 'Comic Sans MS', 'Tahoma',
  'Palatino Linotype', 'Garamond', 'Bookman', 'Candara', 'Arial Black',
  'Courier', 'Franklin Gothic Medium', 'Gill Sans', 'Lucida Sans', 'Segoe UI',
  'Baskerville', 'Playfair Display', 'Merriweather', 'Lora', 'Cinzel',
  'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Oswald'
];

function DraggableElement({ element, index, moveElement, selectElement }) {
  const [{ isDragging }, drag] = useDrag({
    type: 'element',
    item: { index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: 'element',
    hover: (draggedItem) => {
      if (draggedItem.index !== index) {
        moveElement(draggedItem.index, index);
        draggedItem.index = index;
      }
    },
  });

  const renderElement = () => {
    switch (element.type) {
      case 'Imagen de Portada':
        return <img src={Portada} alt="Imagen de Portada" style={element.style} />;
      case 'Título':
      case 'Descripción':
      case 'Redes Sociales':
        return <p style={element.style}>{element.type}</p>;
      case 'Productos':
        return (
          <div style={element.style}>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${element.style.columnsWeb}, 1fr)`, gap: '10px' }}>
              {[...Array(element.style.columnsWeb)].map((_, idx) => (
                <div key={idx} className="product-card" style={{ border: '1px solid #ccc', padding: '10px', borderRadius: '5px' }}>
                  <img src={Product} alt="Producto" style={{ width: '100%', marginBottom: '10px' }} />
                  <p style={{ fontWeight: 'bold', marginBottom: '5px' }}>Título del Producto</p>
                  <p style={{ color: '#555' }}>$ Precio</p>
                </div>
              ))}
            </div>
          </div>
        );
      default:
        return <p style={element.style}>{element.type}</p>;
    }
  };

  return (
    <div
      ref={(node) => drag(drop(node))}
      className="bg-gray-100 p-4 rounded-md mb-2 cursor-pointer shadow hover:shadow-md transition"
      style={{ opacity: isDragging ? 0.5 : 1 }}
      onClick={() => selectElement(index)}
    >
      {renderElement()}
    </div>
  );
}

function ThemeManager() {
  const [themes, setThemes] = useState([]);
  const [currentTheme, setCurrentTheme] = useState(null);
  const [name, setName] = useState('');
  const [layout, setLayout] = useState([
    { type: 'Imagen de Portada', style: { padding: '10px', margin: '10px', textAlign: 'left', fontSize: '16px', fontFamily: 'Arial', fontWeight: 'normal', fontStyle: 'normal', textShadow: 'none', border: '1px solid #000', borderColor: '#000', borderRadius: '0', backgroundColor: '#ffffff' } },
    { type: 'Título', style: { padding: '10px', margin: '10px', textAlign: 'center', fontSize: '24px', fontFamily: 'Arial', fontWeight: 'bold', fontStyle: 'normal', textShadow: 'none', border: '1px solid #000', borderColor: '#000', borderRadius: '0', backgroundColor: '#ffffff' } },
    { type: 'Descripción', style: { padding: '10px', margin: '10px', textAlign: 'justify', fontSize: '14px', fontFamily: 'Arial', fontWeight: 'normal', fontStyle: 'normal', textShadow: 'none', border: '1px solid #000', borderColor: '#000', borderRadius: '0', backgroundColor: '#ffffff' } },
    { type: 'Redes Sociales', style: { padding: '10px', margin: '10px', textAlign: 'center', fontSize: '16px', fontFamily: 'Arial', fontWeight: 'normal', fontStyle: 'normal', textShadow: 'none', border: '1px solid #000', borderColor: '#000', borderRadius: '0', backgroundColor: '#ffffff' } },
    { type: 'Productos', style: { padding: '10px', margin: '10px', textAlign: 'left', fontSize: '16px', fontFamily: 'Arial', fontWeight: 'normal', fontStyle: 'normal', textShadow: 'none', columnsWeb: 3, columnsMobile: 1, border: '1px solid #000', borderColor: '#000', borderRadius: '0', backgroundColor: '#ffffff' } },
  ]);
  const [type, setType] = useState('free');
  const [selectedElementIndex, setSelectedElementIndex] = useState(null);
  const [shadowValues, setShadowValues] = useState({ x: 0, y: 0, blur: 0 });
  const [showForm, setShowForm] = useState(false);
  const [catalogBackgroundImage, setCatalogBackgroundImage] = useState(null);
  const [catalogBackgroundImageUrl, setCatalogBackgroundImageUrl] = useState(''); // URL de fondo

  useEffect(() => {
    const fetchThemes = async () => {
      const querySnapshot = await getDocs(collection(db, 'Themes'));
      const themesData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setThemes(themesData);
    };
    fetchThemes();
  }, []);

  const handleImageUpload = async (file) => {
    const storageRef = ref(storage, `catalogBackgrounds/${file.name}`);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    setCatalogBackgroundImageUrl(url);
  };

  const moveElement = (fromIndex, toIndex) => {
    const updatedLayout = [...layout];
    const [movedElement] = updatedLayout.splice(fromIndex, 1);
    updatedLayout.splice(toIndex, 0, movedElement);
    setLayout(updatedLayout);
  };

  const updateStyle = (key, value) => {
    setLayout((prevLayout) => {
      const updatedLayout = [...prevLayout];
      const updatedElement = { ...updatedLayout[selectedElementIndex] };
      updatedElement.style = { ...updatedElement.style, [key]: value };
      updatedLayout[selectedElementIndex] = updatedElement;
      return updatedLayout;
    });
  };

  const handleShadowChange = (key, value) => {
    const newShadowValues = { ...shadowValues, [key]: value };
    setShadowValues(newShadowValues);
    const shadowPreview = `${newShadowValues.x}px ${newShadowValues.y}px ${newShadowValues.blur}px black`;
    updateStyle('textShadow', shadowPreview);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      Swal.fire('Error!', 'El nombre del tema es obligatorio.', 'error');
      return;
    }

    const themeData = { name, layout, type, catalogBackgroundImageUrl };
    try {
      if (currentTheme?.id) {
        await updateDoc(doc(db, 'Themes', currentTheme.id), themeData);
        setThemes((prevThemes) =>
          prevThemes.map((theme) => (theme.id === currentTheme.id ? { id: theme.id, ...themeData } : theme))
        );
        Swal.fire('Actualizado!', 'El tema ha sido actualizado.', 'success');
      } else {
        const docRef = await addDoc(collection(db, 'Themes'), themeData);
        setThemes([...themes, { id: docRef.id, ...themeData }]);
        Swal.fire('Guardado!', 'El tema ha sido creado.', 'success');
      }
      resetForm();
    } catch (error) {
      Swal.fire('Error!', 'Hubo un problema al guardar el tema.', 'error');
    }
  };

  const resetForm = () => {
    setName('');
    setLayout([
      { type: 'Imagen de Portada', style: { padding: '10px', margin: '10px', textAlign: 'left', fontSize: '16px', fontFamily: 'Arial', fontWeight: 'normal', fontStyle: 'normal', textShadow: 'none', border: '1px solid #000', borderColor: '#000', borderRadius: '0', backgroundColor: '#ffffff' } },
      { type: 'Título', style: { padding: '10px', margin: '10px', textAlign: 'center', fontSize: '24px', fontFamily: 'Arial', fontWeight: 'bold', fontStyle: 'normal', textShadow: 'none', border: '1px solid #000', borderColor: '#000', borderRadius: '0', backgroundColor: '#ffffff' } },
      { type: 'Descripción', style: { padding: '10px', margin: '10px', textAlign: 'justify', fontSize: '14px', fontFamily: 'Arial', fontWeight: 'normal', fontStyle: 'normal', textShadow: 'none', border: '1px solid #000', borderColor: '#000', borderRadius: '0', backgroundColor: '#ffffff' } },
      { type: 'Redes Sociales', style: { padding: '10px', margin: '10px', textAlign: 'center', fontSize: '16px', fontFamily: 'Arial', fontWeight: 'normal', fontStyle: 'normal', textShadow: 'none', border: '1px solid #000', borderColor: '#000', borderRadius: '0', backgroundColor: '#ffffff' } },
      { type: 'Productos', style: { padding: '10px', margin: '10px', textAlign: 'left', fontSize: '16px', fontFamily: 'Arial', fontWeight: 'normal', fontStyle: 'normal', textShadow: 'none', columnsWeb: 3, columnsMobile: 1, border: '1px solid #000', borderColor: '#000', borderRadius: '0', backgroundColor: '#ffffff' } },
    ]);
    setType('free');
    setCurrentTheme(null);
    setSelectedElementIndex(null);
    setShadowValues({ x: 0, y: 0, blur: 0 });
    setShowForm(false);
    setCatalogBackgroundImageUrl('');
  };

  const editTheme = (theme) => {
    setCurrentTheme(theme);
    setName(theme.name);
    setLayout(theme.layout);
    setType(theme.type);
    setCatalogBackgroundImageUrl(theme.catalogBackgroundImageUrl || '');
    setShowForm(true);
  };

  const deleteTheme = async (id) => {
    try {
      await deleteDoc(doc(db, 'Themes', id));
      setThemes(themes.filter((theme) => theme.id !== id));
      Swal.fire('Eliminado!', 'El tema ha sido eliminado.', 'success');
    } catch (error) {
      Swal.fire('Error!', 'Hubo un problema al eliminar el tema.', 'error');
    }
  };

  const selectedElement = selectedElementIndex !== null ? layout[selectedElementIndex] : null;

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="min-h-screen flex">
        {showForm ? (
          <div className={`p-8 bg-gray-100 flex-1 overflow-y-auto`}>
            <h1 className="text-3xl font-bold mb-8 text-center">Gestión de Temas Visuales</h1>
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-8">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Nombre del Tema</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Imagen de Fondo del Catálogo</label>
                <input
                  type="file"
                  onChange={(e) => handleImageUpload(e.target.files[0])}
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Disposición de Elementos</label>
                {layout.map((element, index) => (
                  <DraggableElement
                    key={index}
                    element={element}
                    index={index}
                    moveElement={moveElement}
                    selectElement={setSelectedElementIndex}
                  />
                ))}
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Tipo</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="free">Free</option>
                  <option value="premium">Premium</option>
                </select>
              </div>
              <div className="flex space-x-4">
                <button type="submit" className="w-full bg-blue-600 text-white p-3 rounded-md hover:bg-blue-700 transition">
                  {currentTheme ? 'Actualizar Tema' : 'Guardar Tema'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="w-full bg-gray-500 text-white p-3 rounded-md hover:bg-gray-600 transition"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="w-full p-8 bg-gray-100">
            <h1 className="text-3xl font-bold mb-8 text-center">Lista de Temas</h1>
            <div className="mb-4">
              <button
                onClick={() => setShowForm(true)}
                className="bg-blue-600 text-white p-3 rounded-md hover:bg-blue-700 transition"
              >
                Nuevo Tema
              </button>
            </div>
            <ul>
              {themes.map((theme) => (
                <li key={theme.id} className="bg-white p-4 rounded-md shadow mb-2 flex justify-between items-center">
                  <span>{theme.name}</span>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => editTheme(theme)}
                      className="bg-blue-500 text-white p-2 rounded-md hover:bg-blue-600 transition"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => deleteTheme(theme.id)}
                      className="bg-red-500 text-white p-2 rounded-md hover:bg-red-600 transition"
                    >
                      Eliminar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
        {selectedElement && showForm && (
          <div className="w-1/4 bg-white p-4 border-l shadow-md h-screen sticky top-0 overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Editar {selectedElement.type}</h2>
              <button onClick={() => setSelectedElementIndex(null)} className="text-gray-500 hover:text-gray-700">
                <AiOutlineClose size={20} />
              </button>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">Padding</label>
              <input
                type="text"
                value={selectedElement.style.padding}
                onChange={(e) => updateStyle('padding', e.target.value)}
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">Margin</label>
              <input
                type="text"
                value={selectedElement.style.margin}
                onChange={(e) => updateStyle('margin', e.target.value)}
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">Alineación de Texto</label>
              <select
                value={selectedElement.style.textAlign}
                onChange={(e) => updateStyle('textAlign', e.target.value)}
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="left">Izquierda</option>
                <option value="center">Centro</option>
                <option value="right">Derecha</option>
                <option value="justify">Justificado</option>
              </select>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">Tamaño de Fuente</label>
              <input
                type="text"
                value={selectedElement.style.fontSize}
                onChange={(e) => updateStyle('fontSize', e.target.value)}
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">Tipo de Fuente</label>
              <select
                value={selectedElement.style.fontFamily}
                onChange={(e) => updateStyle('fontFamily', e.target.value)}
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              >
                {fonts.map((font) => (
                  <option key={font} value={font} style={{ fontFamily: font }}>
                    {font}
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">Peso de la Fuente</label>
              <select
                value={selectedElement.style.fontWeight}
                onChange={(e) => updateStyle('fontWeight', e.target.value)}
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="normal">Normal</option>
                <option value="bold">Bold</option>
                <option value="lighter">Lighter</option>
                <option value="bolder">Bolder</option>
              </select>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">Cursiva</label>
              <select
                value={selectedElement.style.fontStyle}
                onChange={(e) => updateStyle('fontStyle', e.target.value)}
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="normal">Normal</option>
                <option value="italic">Cursiva</option>
              </select>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">Sombra del Texto</label>
              <div className="flex space-x-2">
                <input
                  type="number"
                  placeholder="X"
                  value={shadowValues.x}
                  onChange={(e) => handleShadowChange('x', e.target.value)}
                  className="w-16 p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
                <input
                  type="number"
                  placeholder="Y"
                  value={shadowValues.y}
                  onChange={(e) => handleShadowChange('y', e.target.value)}
                  className="w-16 p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
                <input
                  type="number"
                  placeholder="Blur"
                  value={shadowValues.blur}
                  onChange={(e) => handleShadowChange('blur', e.target.value)}
                  className="w-16 p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <p className="mt-2 text-sm text-gray-500">Sombra negra por defecto para previsualización</p>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">Borde</label>
              <input
                type="text"
                value={selectedElement.style.border}
                onChange={(e) => updateStyle('border', e.target.value)}
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">Color del Borde</label>
              <input
                type="color"
                value={selectedElement.style.borderColor}
                onChange={(e) => updateStyle('borderColor', e.target.value)}
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">Radio del Borde</label>
              <input
                type="text"
                value={selectedElement.style.borderRadius}
                onChange={(e) => updateStyle('borderRadius', e.target.value)}
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">Color de Fondo</label>
              <input
                type="color"
                value={selectedElement.style.backgroundColor}
                onChange={(e) => updateStyle('backgroundColor', e.target.value)}
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"
              />
            </div>
            {selectedElement.type === 'Productos' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Columnas (Web)</label>
                <input
                  type="number"
                  value={selectedElement.style.columnsWeb}
                  onChange={(e) => updateStyle('columnsWeb', e.target.value)}
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
                <label className="block text-sm font-medium text-gray-700">Columnas (Móvil)</label>
                <input
                  type="number"
                  value={selectedElement.style.columnsMobile}
                  onChange={(e) => updateStyle('columnsMobile', e.target.value)}
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </DndProvider>
  );
}

export default ThemeManager;
