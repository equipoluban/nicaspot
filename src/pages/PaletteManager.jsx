import React, { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import Swal from 'sweetalert2';
import { AiOutlineEdit, AiOutlineDelete } from 'react-icons/ai';

function PaletteManager() {
  const [palettes, setPalettes] = useState([]);
  const [name, setName] = useState('');
  const [colors, setColors] = useState(['#000000', '#000000', '#000000', '#000000']);
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentPaletteId, setCurrentPaletteId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const { user } = useAuth();

  // Fetch existing palettes
  useEffect(() => {
    const fetchPalettes = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'Palettes'));
        const palettesData = querySnapshot.docs
          .map(doc => ({
            id: doc.id,
            ...doc.data(),
          }))
          .filter(palette => palette.userId === user.uid);
        
        setPalettes(palettesData);
      } catch (error) {
        console.error("Error fetching palettes:", error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudieron cargar las paletas',
        });
      } finally {
        setLoading(false);
      }
    };
    
    if (user) {
      fetchPalettes();
    }
  }, [user]);

  const handleColorChange = (index, value) => {
    const newColors = [...colors];
    newColors[index] = value;
    setColors(newColors);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || colors.some(color => !color)) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Todos los campos son obligatorios.',
      });
      return;
    }

    setIsProcessing(true);

    try {
      // Mostrar alerta de carga
      Swal.fire({
        title: editMode ? 'Actualizando paleta...' : 'Creando paleta...',
        html: 'Por favor espera mientras procesamos tu solicitud.',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      if (editMode && currentPaletteId) {
        // Update existing palette
        await updateDoc(doc(db, 'Palettes', currentPaletteId), {
          name,
          colors
        });
        setPalettes((prev) =>
          prev.map((palette) =>
            palette.id === currentPaletteId
              ? { ...palette, name, colors }
              : palette
          )
        );
        Swal.fire({
          icon: 'success',
          title: 'Paleta actualizada',
          text: 'La paleta se ha actualizado exitosamente.',
          timer: 1500,
          showConfirmButton: false
        });
      } else {
        // Add new palette
        const newPalette = { 
          name, 
          colors,
          userId: user.uid
        };
        const docRef = await addDoc(collection(db, 'Palettes'), newPalette);
        setPalettes([...palettes, { id: docRef.id, ...newPalette }]);
        Swal.fire({
          icon: 'success',
          title: 'Paleta creada',
          text: 'La paleta se ha guardado exitosamente.',
          timer: 1500,
          showConfirmButton: false
        });
      }

      handleCancel();
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Hubo un problema al guardar la paleta. Inténtalo de nuevo.',
      });
      console.error('Error saving palette:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancel = () => {
    setName('');
    setColors(['#000000', '#000000', '#000000', '#000000']);
    setShowForm(false);
    setEditMode(false);
    setCurrentPaletteId(null);
  };

  const handleDelete = async (paletteId) => {
    const confirm = await Swal.fire({
      title: '¿Estás seguro?',
      text: '¡No podrás revertir esto!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminarla!',
    });

    if (confirm.isConfirmed) {
      try {
        setIsProcessing(true);
        Swal.fire({
          title: 'Eliminando paleta...',
          html: 'Por favor espera mientras eliminamos tu paleta.',
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        await deleteDoc(doc(db, 'Palettes', paletteId));
        setPalettes(palettes.filter((palette) => palette.id !== paletteId));
        
        Swal.fire({
          icon: 'success',
          title: 'Eliminada!',
          text: 'La paleta ha sido eliminada.',
          timer: 1500,
          showConfirmButton: false
        });
      } catch (error) {
        Swal.fire('Error!', 'Hubo un problema al eliminar la paleta.', 'error');
        console.error('Error deleting palette:', error);
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const handleEdit = (palette) => {
    setName(palette.name);
    setColors(palette.colors);
    setCurrentPaletteId(palette.id);
    setShowForm(true);
    setEditMode(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen p-8 bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-lg">Cargando paletas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 bg-gray-100">
      <h1 className="text-3xl font-bold mb-8 text-center">Mis Paletas de Colores</h1>
      <div className="max-w-5xl mx-auto">
        {!showForm ? (
          <>
            <button
              onClick={() => setShowForm(true)}
              className={`mb-8 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition ${
                isProcessing ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              disabled={isProcessing}
            >
              Crear Nueva Paleta
            </button>
            
            {palettes.length === 0 ? (
              <div className="bg-white p-8 rounded-lg shadow-lg text-center">
                <p className="text-gray-600">No has creado ninguna paleta todavía.</p>
                <button
                  onClick={() => setShowForm(true)}
                  className={`mt-4 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition ${
                    isProcessing ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  disabled={isProcessing}
                >
                  Crear mi primera paleta
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {palettes.map((palette) => (
                  <div 
                    key={palette.id} 
                    className="bg-white rounded-lg shadow-lg p-6 relative"
                  >
                    <h2 className="text-xl font-semibold">{palette.name}</h2>
                    <div className="flex space-x-2 mt-4">
                      {palette.colors.map((color, index) => (
                        <div 
                          key={index} 
                          className="w-8 h-8 rounded-full border border-gray-300" 
                          style={{ backgroundColor: color }}
                        ></div>
                      ))}
                    </div>
                    <div className="absolute top-4 right-4 space-x-2 flex">
                      <button
                        onClick={() => !isProcessing && handleEdit(palette)}
                        className={`text-blue-500 hover:text-blue-700 ${
                          isProcessing ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                        title="Editar paleta"
                        disabled={isProcessing}
                      >
                        <AiOutlineEdit size={20} />
                      </button>
                      <button
                        onClick={() => !isProcessing && handleDelete(palette.id)}
                        className={`text-red-500 hover:text-red-700 ${
                          isProcessing ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                        title="Eliminar paleta"
                        disabled={isProcessing}
                      >
                        <AiOutlineDelete size={20} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-8">
            <h2 className="text-xl font-semibold mb-6">
              {editMode ? 'Editar Paleta' : 'Nueva Paleta'}
            </h2>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">Nombre de la Paleta</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                required
                disabled={isProcessing}
              />
            </div>

            {['Título', 'Texto', 'Botón', 'Texto del Botón'].map((label, index) => (
              <div className="mb-4 flex items-center space-x-4" key={index}>
                <label className="block text-sm font-medium text-gray-700 flex-1">{label}</label>
                <input
                  type="color"
                  value={colors[index]}
                  onChange={(e) => handleColorChange(index, e.target.value)}
                  className="h-8 w-8 border-none rounded-full cursor-pointer"
                  required
                  disabled={isProcessing}
                />
                <input
                  type="text"
                  value={colors[index]}
                  onChange={(e) => handleColorChange(index, e.target.value)}
                  className="w-20 p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  required
                  disabled={isProcessing}
                />
              </div>
            ))}

            <div className="flex space-x-4">
              <button 
                type="submit" 
                className={`w-full bg-blue-600 text-white p-3 rounded-md hover:bg-blue-700 transition ${
                  isProcessing ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <div className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {editMode ? 'Actualizando...' : 'Creando...'}
                  </div>
                ) : editMode ? 'Actualizar Paleta' : 'Guardar Paleta'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className={`w-full bg-gray-500 text-white p-3 rounded-md hover:bg-gray-600 transition ${
                  isProcessing ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                disabled={isProcessing}
              >
                Cancelar
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default PaletteManager;
