import React, { useEffect, useState, useCallback, useMemo, memo } from "react";
import { useParams } from "react-router-dom";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db, storage } from "../services/firebase";
import { Rnd } from "react-rnd";
import { useDrop } from "react-dnd";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { ref, listAll, getDownloadURL, uploadBytes } from "firebase/storage";
import Swal from "sweetalert2";
import * as HeroIcons from "@heroicons/react/24/outline"; // Importar todos los iconos de Heroicons
import { v4 as uuidv4 } from "uuid"; // Para generar claves únicas

// Componente Rnd memorizado para evitar re-renderizaciones innecesarias
const MemoizedRnd = memo(({ element, updateElement, selectedElement, setSelectedElement }) => {
  return (
    <Rnd
      key={element.id} // Usar el ID único del elemento como clave
      default={{
        x: element.style.x,
        y: element.style.y,
        width: element.style.width,
        height: element.style.height,
      }}
      onDragStop={(e, d) => {
        updateElement(element.id, {
          style: { ...element.style, x: d.x, y: d.y },
        });
      }}
      onResizeStop={(e, direction, ref, delta, position) => {
        updateElement(element.id, {
          style: {
            ...element.style,
            width: ref.style.width,
            height: ref.style.height,
            ...position,
          },
        });
      }}
      bounds="parent"
    >
      <div
        style={{
          ...element.style,
          display: "flex",
          alignItems: "center",
          justifyContent: element.style.textAlign,
          cursor: "move",
          backgroundColor: element.style.backgroundColor,
          color: element.style.color,
          fontSize: `${element.style.fontSize}px`,
          boxShadow: element.style.boxShadow,
          opacity: element.style.opacity,
          transform: element.style.transform,
          fontWeight: element.style.fontWeight,
          fontStyle: element.style.fontStyle,
          fontFamily: element.style.fontFamily,
          border: selectedElement?.id === element.id ? "2px solid #00b4d8" : "none",
        }}
        onClick={() => setSelectedElement(element)}
      >
        {element.type === "text" ? (
          <textarea
            value={element.content}
            onChange={(e) => updateElement(element.id, { content: e.target.value })}
            style={{
              width: "100%",
              height: "100%",
              backgroundColor: "transparent",
              border: "none",
              outline: "none",
              resize: "none",
              fontSize: `${element.style.fontSize}px`,
              color: element.style.color,
              textAlign: element.style.textAlign,
              fontWeight: element.style.fontWeight,
              fontStyle: element.style.fontStyle,
              fontFamily: element.style.fontFamily,
            }}
          />
        ) : element.type === "image" ? (
          <img
            src={element.content}
            alt="element"
            className="w-full h-full object-cover"
            onError={(e) => {
              console.error("Error cargando la imagen:", element.content);
              e.target.style.display = "none";
            }}
          />
        ) : element.type === "icon" ? (
          <div className="w-full h-full flex items-center justify-center">
            {React.createElement(HeroIcons[element.content], { className: "w-12 h-12" })}
          </div>
        ) : null}
      </div>
    </Rnd>
  );
});

const AnimatedBookEditor = ({
  page,
  onUpdatePage,
  onAddPage,
  userId,
  pages,
  setCurrentPage,
  currentPageIndex,
  bookId, // Recibir bookId como prop
}) => {
  const [elements, setElements] = useState(page?.elements || []);
  const [selectedElement, setSelectedElement] = useState(null);
  const [images, setImages] = useState([]);
  const [activeTab, setActiveTab] = useState("elements");
  const [iconSearch, setIconSearch] = useState(""); // Estado para buscar íconos
  const [imageSearch, setImageSearch] = useState(""); // Estado para buscar imágenes

  // Cargar imágenes del usuario desde Firebase Storage
  useEffect(() => {
    const loadImages = async () => {
      const imagesRef = ref(storage, `users/${userId}/images`);
      const res = await listAll(imagesRef);
      const urls = await Promise.all(res.items.map((item) => getDownloadURL(item)));
      setImages(urls);
    };
    loadImages();
  }, [userId]);

  // Sincronizar elementos con la página actual
  useEffect(() => {
    setElements(page?.elements || []);
  }, [page]);

  // Función para agregar un nuevo elemento a la página
  const addElement = useCallback((type, content, predefinedSize = { width: 100, height: 100 }) => {
    const newElement = {
      id: uuidv4(), // Usar UUID para claves únicas
      type,
      content,
      style: {
        width: predefinedSize.width,
        height: predefinedSize.height,
        x: 50,
        y: 50,
        fontSize: 16,
        color: "#000000",
        backgroundColor: "transparent",
        border: "none",
        borderRadius: 0,
        boxShadow: "none",
        opacity: 1,
        transform: "rotate(0deg)",
        textAlign: "left",
        fontWeight: "normal",
        fontStyle: "normal",
        fontFamily: "Arial",
      },
    };
    setElements((prevElements) => {
      const updatedElements = [...prevElements, newElement];
      onUpdatePage(updatedElements); // Actualiza la página en el estado global
      return updatedElements;
    });
  }, [onUpdatePage]);

  // Función para actualizar un elemento
  const updateElement = useCallback((id, updates) => {
    setElements((prevElements) => {
      const updatedElements = prevElements.map((element) =>
        element.id === id ? { ...element, ...updates } : element
      );
      onUpdatePage(updatedElements); // Actualiza la página en el estado global
      return updatedElements;
    });
  }, [onUpdatePage]);

  // Función para eliminar un elemento
  const deleteElement = useCallback((id) => {
    setElements((prevElements) => {
      const filteredElements = prevElements.filter((element) => element.id !== id);
      onUpdatePage(filteredElements); // Actualiza la página en el estado global
      return filteredElements;
    });
  }, [onUpdatePage]);

  // Drop target para agregar elementos arrastrados
  const [, drop] = useDrop(() => ({
    accept: "element",
    drop: (item) => {
      addElement(item.type, item.type === "text" ? "Nuevo Texto" : "", item.predefinedSize);
    },
  }));

  // Función para subir imágenes
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageRef = ref(storage, `users/${userId}/images/${file.name}`);
      await uploadBytes(imageRef, file);
      const url = await getDownloadURL(imageRef);
      setImages((prevImages) => [...prevImages, url]);
    }
  };

  // Función para eliminar una página con confirmación
  const handleDeletePage = useCallback(
    (index) => {
      Swal.fire({
        title: "¿Estás seguro?",
        text: "¡No podrás revertir esto!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Sí, eliminar",
      }).then((result) => {
        if (result.isConfirmed) {
          const updatedPages = pages.filter((_, i) => i !== index);
          setPages(updatedPages);
          if (index === currentPageIndex) {
            setCurrentPage(0);
          }
          updateDoc(doc(db, "animatedBooks", bookId), { pages: updatedPages }); // Usar bookId
          Swal.fire("¡Eliminado!", "La página ha sido eliminada.", "success");
        }
      });
    },
    [pages, currentPageIndex, setCurrentPage, bookId] // Añadir bookId a las dependencias
  );

  // Filtrar íconos basados en la búsqueda
  const filteredIcons = Object.keys(HeroIcons)
    .filter((iconName) =>
      iconName.toLowerCase().includes(iconSearch.toLowerCase())
    )
    .map((iconName) => {
      const IconComponent = HeroIcons[iconName];
      return (
        <div
          key={iconName}
          className="p-2 cursor-pointer border border-gray-300 mb-2 hover:bg-gray-100 rounded flex items-center justify-center"
          onClick={() => addElement("icon", iconName)}
        >
          <IconComponent className="w-6 h-6" />
        </div>
      );
    });

  // Filtrar imágenes basadas en la búsqueda
  const filteredImages = images
    .filter((image) =>
      image.toLowerCase().includes(imageSearch.toLowerCase())
    )
    .map((image, index) => (
      <img
        key={index}
        src={image}
        alt={`Imagen ${index}`}
        className="w-full h-20 object-cover cursor-pointer hover:opacity-80 rounded"
        onClick={() => addElement("image", image)}
      />
    ));

  // Memorizar elementos para evitar re-renderizaciones innecesarias
  const memoizedElements = useMemo(() => elements, [elements]);

  return (
    <div className="flex h-screen w-full">
      {/* Panel de elementos a la izquierda */}
      <div className="w-64 p-4 border-r border-gray-300 bg-white">
        <h3 className="text-lg font-bold mb-4">Herramientas</h3>

        {/* Pestañas */}
        <div className="flex mb-4">
          <button
            className={`flex-1 p-2 ${activeTab === "elements" ? "bg-gray-200" : ""}`}
            onClick={() => setActiveTab("elements")}
          >
            Elementos
          </button>
          <button
            className={`flex-1 p-2 ${activeTab === "images" ? "bg-gray-200" : ""}`}
            onClick={() => setActiveTab("images")}
          >
            Imágenes
          </button>
        </div>

        {/* Contenido de las pestañas */}
        {activeTab === "elements" ? (
          <>
            {/* Buscador de íconos */}
            <div className="mb-4">
              <input
                type="text"
                placeholder="Buscar íconos..."
                value={iconSearch}
                onChange={(e) => setIconSearch(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded"
              />
            </div>

            {/* Galería de íconos */}
            <div className="mb-6 h-64 overflow-y-auto">
              <h4 className="text-md font-semibold mb-2">Iconos</h4>
              <div className="grid grid-cols-3 gap-2">{filteredIcons}</div>
            </div>

            {/* Sección de Textos */}
            <div className="mb-6">
              <h4 className="text-md font-semibold mb-2">Textos</h4>
              <div
                className="p-2 cursor-pointer border border-gray-300 mb-2 hover:bg-gray-100 rounded"
                onClick={() => addElement("text", "Nuevo Texto")}
              >
                Agregar Texto
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Buscador de imágenes */}
            <div className="mb-4">
              <input
                type="text"
                placeholder="Buscar imágenes..."
                value={imageSearch}
                onChange={(e) => setImageSearch(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded"
              />
            </div>

            {/* Sección de Subida de Recursos */}
            <div className="mb-6">
              <h4 className="text-md font-semibold mb-2">Subir Recursos</h4>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="w-full p-2 border border-gray-300 mb-2 rounded"
              />
              <div className="grid grid-cols-2 gap-2 h-40 overflow-y-auto">
                {filteredImages}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Hoja en el centro */}
      <div
        ref={drop}
        className="flex-1 relative border border-gray-300 bg-gray-50 flex justify-center items-center"
        style={{ width: "816px", height: "1056px", margin: "auto" }} // Tamaño de hoja carta
      >
        {memoizedElements.map((element) => (
          <MemoizedRnd
            key={element.id}
            element={element}
            updateElement={updateElement}
            selectedElement={selectedElement}
            setSelectedElement={setSelectedElement}
          />
        ))}
      </div>

      {/* Panel de propiedades a la derecha */}
      {selectedElement && (
        <div className="w-64 p-4 border-l border-gray-300 bg-white">
          <h3 className="text-lg font-bold mb-4">Propiedades</h3>
          {selectedElement.type === "text" && (
            <>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Texto:</label>
                <input
                  type="text"
                  value={selectedElement.content}
                  onChange={(e) =>
                    updateElement(selectedElement.id, { content: e.target.value })
                  }
                  className="w-full p-2 border border-gray-300 rounded"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Tamaño de texto:</label>
                <input
                  type="number"
                  value={selectedElement.style.fontSize}
                  onChange={(e) =>
                    updateElement(selectedElement.id, {
                      style: { ...selectedElement.style, fontSize: e.target.value },
                    })
                  }
                  className="w-full p-2 border border-gray-300 rounded"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Color de texto:</label>
                <input
                  type="color"
                  value={selectedElement.style.color}
                  onChange={(e) =>
                    updateElement(selectedElement.id, {
                      style: { ...selectedElement.style, color: e.target.value },
                    })
                  }
                  className="w-full p-1 border border-gray-300 rounded"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Alineación:</label>
                <select
                  value={selectedElement.style.textAlign}
                  onChange={(e) =>
                    updateElement(selectedElement.id, {
                      style: { ...selectedElement.style, textAlign: e.target.value },
                    })
                  }
                  className="w-full p-2 border border-gray-300 rounded"
                >
                  <option value="left">Izquierda</option>
                  <option value="center">Centro</option>
                  <option value="right">Derecha</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Fuente:</label>
                <select
                  value={selectedElement.style.fontFamily}
                  onChange={(e) =>
                    updateElement(selectedElement.id, {
                      style: { ...selectedElement.style, fontFamily: e.target.value },
                    })
                  }
                  className="w-full p-2 border border-gray-300 rounded"
                >
                  <option value="Arial">Arial</option>
                  <option value="Times New Roman">Times New Roman</option>
                  <option value="Courier New">Courier New</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Estilo:</label>
                <div className="flex space-x-2">
                  <button
                    onClick={() =>
                      updateElement(selectedElement.id, {
                        style: {
                          ...selectedElement.style,
                          fontWeight:
                            selectedElement.style.fontWeight === "bold" ? "normal" : "bold",
                        },
                      })
                    }
                    className={`p-2 border border-gray-300 rounded ${
                      selectedElement.style.fontWeight === "bold" ? "bg-gray-200" : ""
                    }`}
                  >
                    Negrita
                  </button>
                  <button
                    onClick={() =>
                      updateElement(selectedElement.id, {
                        style: {
                          ...selectedElement.style,
                          fontStyle:
                            selectedElement.style.fontStyle === "italic" ? "normal" : "italic",
                        },
                      })
                    }
                    className={`p-2 border border-gray-300 rounded ${
                      selectedElement.style.fontStyle === "italic" ? "bg-gray-200" : ""
                    }`}
                  >
                    Cursiva
                  </button>
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Sombra:</label>
                <input
                  type="text"
                  value={selectedElement.style.boxShadow}
                  onChange={(e) =>
                    updateElement(selectedElement.id, {
                      style: { ...selectedElement.style, boxShadow: e.target.value },
                    })
                  }
                  className="w-full p-2 border border-gray-300 rounded"
                />
              </div>
            </>
          )}
          {selectedElement.type === "icon" && (
            <>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Color de icono:</label>
                <input
                  type="color"
                  value={selectedElement.style.color}
                  onChange={(e) =>
                    updateElement(selectedElement.id, {
                      style: { ...selectedElement.style, color: e.target.value },
                    })
                  }
                  className="w-full p-1 border border-gray-300 rounded"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Tamaño de icono:</label>
                <input
                  type="number"
                  value={selectedElement.style.fontSize}
                  onChange={(e) =>
                    updateElement(selectedElement.id, {
                      style: { ...selectedElement.style, fontSize: e.target.value },
                    })
                  }
                  className="w-full p-2 border border-gray-300 rounded"
                />
              </div>
            </>
          )}
          {selectedElement.type === "image" && (
            <>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Borde redondeado:</label>
                <input
                  type="number"
                  value={selectedElement.style.borderRadius}
                  onChange={(e) =>
                    updateElement(selectedElement.id, {
                      style: { ...selectedElement.style, borderRadius: e.target.value },
                    })
                  }
                  className="w-full p-2 border border-gray-300 rounded"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Sombra:</label>
                <input
                  type="text"
                  value={selectedElement.style.boxShadow}
                  onChange={(e) =>
                    updateElement(selectedElement.id, {
                      style: { ...selectedElement.style, boxShadow: e.target.value },
                    })
                  }
                  className="w-full p-2 border border-gray-300 rounded"
                />
              </div>
            </>
          )}
          <button
            onClick={() => deleteElement(selectedElement.id)}
            className="w-full p-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Eliminar
          </button>
        </div>
      )}

      {/* Lista de páginas en la parte inferior */}
      <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-300 p-2 flex justify-center overflow-x-auto">
        {pages.map((p, index) => (
          <div
            key={index}
            className={`flex-shrink-0 w-20 h-20 m-1 border ${
              page === p ? "border-blue-500" : "border-gray-300"
            } cursor-pointer`}
            onClick={() => setCurrentPage(index)}
          >
            <div className="w-full h-full flex justify-center items-center">
              <span className="text-sm">Página {index + 1}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeletePage(index);
                }}
                className="text-red-500 hover:text-red-700"
              >
                ×
              </button>
            </div>
          </div>
        ))}
        <div
          className="flex-shrink-0 w-20 h-20 m-1 border border-gray-300 cursor-pointer flex justify-center items-center"
          onClick={onAddPage}
        >
          <span className="text-2xl">+</span>
        </div>
      </div>
    </div>
  );
};

const AnimatedBookEditorWrapper = () => {
  const { bookId } = useParams();
  const [book, setBook] = useState(null);
  const [page, setPage] = useState(null);
  const [pages, setPages] = useState([]);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const userId = "user-id"; // Reemplaza con el ID del usuario actual

  useEffect(() => {
    const loadBook = async () => {
      try {
        const bookDoc = await getDoc(doc(db, "animatedBooks", bookId));
        if (bookDoc.exists()) {
          const bookData = bookDoc.data();
          void("Datos del libro cargados:", bookData); // Verifica los datos
          setBook(bookData);
          setPages(bookData.pages || [{ elements: [] }]);
          setPage(bookData.pages[0] || { elements: [] });
        } else {
          void("El libro no existe, creando uno nuevo..."); // Verifica si se crea un libro nuevo
          const defaultPage = { elements: [] };
          setPages([defaultPage]);
          setPage(defaultPage);
        }
      } catch (error) {
        console.error("Error cargando el libro:", error);
      }
    };
    loadBook();
  }, [bookId]);

  const handleUpdatePage = (updatedElements) => {
    const updatedPage = { ...page, elements: updatedElements };
    setPage(updatedPage);
    const updatedPages = [...pages];
    updatedPages[currentPageIndex] = updatedPage;
    setPages(updatedPages);
    // Guardar cambios en Firestore
    updateDoc(doc(db, "animatedBooks", bookId), { pages: updatedPages });
  };

  const handleAddPage = () => {
    const newPage = { elements: [] };
    const updatedPages = [...pages, newPage];
    setPages(updatedPages);
    setCurrentPageIndex(updatedPages.length - 1); // Cambiar a la nueva página
    setPage(newPage); // Actualizar la página actual
  };

  const setCurrentPage = (index) => {
    setCurrentPageIndex(index);
    setPage(pages[index]);
  };

  if (!page) {
    return <div className="flex justify-center items-center h-screen">Cargando libro...</div>;
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div>
        <h1 className="text-2xl font-bold text-center my-4">{book?.title || "Nuevo Libro"}</h1>
        <AnimatedBookEditor
          page={page}
          onUpdatePage={handleUpdatePage}
          onAddPage={handleAddPage}
          userId={userId}
          pages={pages}
          setCurrentPage={setCurrentPage}
          currentPageIndex={currentPageIndex}
          bookId={bookId} // Pasar bookId como prop
        />
      </div>
    </DndProvider>
  );
};

export default AnimatedBookEditorWrapper;
