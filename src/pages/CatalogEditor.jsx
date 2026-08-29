import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Editor, Frame, Element } from '@craftjs/core';
import { FiPlus, FiMinus, FiMaximize } from 'react-icons/fi';
import { apiFetch } from '../services/api';
import { DeviceProvider } from '../context/DeviceContext';
import { Topbar } from '../components/editor/craft/Topbar';
import { Sidebar } from '../components/editor/craft/Sidebar';
import { Toolbox } from '../components/editor/craft/Toolbox';
import { Container } from '../components/editor/craft/Container';
import { TextComponent } from '../components/editor/craft/TextComponent';
import { ButtonComponent } from '../components/editor/craft/ButtonComponent';
import { ImageComponent } from '../components/editor/craft/ImageComponent';
import { ProductGridComponent } from '../components/editor/craft/ProductGridComponent';
import { HeadingComponent } from '../components/editor/craft/HeadingComponent';
import { DividerComponent } from '../components/editor/craft/DividerComponent';
import { SpacerComponent } from '../components/editor/craft/SpacerComponent';
import { VideoComponent } from '../components/editor/craft/VideoComponent';
import { AccordionComponent } from '../components/editor/craft/AccordionComponent';
import { MapComponent } from '../components/editor/craft/MapComponent';
import { CarouselComponent } from '../components/editor/craft/CarouselComponent';
import { CheckoutComponent } from '../components/editor/craft/CheckoutComponent';
import { PricingTableComponent } from '../components/editor/craft/PricingTableComponent';
import { CountdownComponent } from '../components/editor/craft/CountdownComponent';
import { LottieComponent } from '../components/editor/craft/LottieComponent';
import { NavbarComponent } from '../components/editor/craft/NavbarComponent';
import { IconComponent } from '../components/editor/craft/IconComponent';
import { GridComponent } from '../components/editor/craft/GridComponent';
import { SocialWidgetComponent } from '../components/editor/craft/SocialWidgetComponent';
import { CollabManager } from '../components/editor/craft/CollabManager';
import { useEditor } from '@craftjs/core';
import Swal from 'sweetalert2';
import { CatalogEditorProvider } from '../context/CatalogEditorContext';

const EditorShortcuts = () => {
  const { actions, query, selected } = useEditor((state) => {
    const selectedNodes = Array.from(state.events.selected);
    return {
      selected: selectedNodes[0]
    };
  });

  const clipboardRef = React.useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      // No interceptar si el usuario está escribiendo en un input
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) || e.target.isContentEditable) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          e.preventDefault();
          actions.history.redo();
        } else {
          e.preventDefault();
          actions.history.undo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        actions.history.redo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
        if (selected && selected !== 'ROOT') {
          e.preventDefault();
          const tree = query.node(selected).toNodeTree();
          clipboardRef.current = {
            tree,
            originalNodeId: selected
          };
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
        if (clipboardRef.current) {
          e.preventDefault();
          try {
            const { tree: originalTree, originalNodeId } = clipboardRef.current;
            
            let parentId = null;
            let index = undefined;

            try {
              const originalNode = query.node(originalNodeId).get();
              if (originalNode) {
                parentId = originalNode.data.parent;
                const parentNodes = query.node(parentId).get().data.nodes;
                index = parentNodes.indexOf(originalNodeId) + 1;
              }
            } catch (err) {
               // original node might be deleted
            }

            if (!parentId) {
              if (selected && selected !== 'ROOT') {
                parentId = query.node(selected).get().data.parent;
                const parentNodes = query.node(parentId).get().data.nodes;
                index = parentNodes.indexOf(selected) + 1;
              } else {
                parentId = 'ROOT';
              }
            }

            const idMap = {};
            const generateNewId = () => Math.random().toString(36).substring(2, 11);
            Object.keys(originalTree.nodes).forEach(id => {
              idMap[id] = generateNewId();
            });

            const newNodes = {};
            Object.keys(originalTree.nodes).forEach(id => {
              const oldNode = originalTree.nodes[id];
              const newId = idMap[id];
              newNodes[newId] = {
                ...oldNode,
                id: newId,
                data: {
                  ...oldNode.data,
                  nodes: (oldNode.data.nodes || []).map(childId => idMap[childId] || childId),
                  linkedNodes: Object.keys(oldNode.data.linkedNodes || {}).reduce((acc, key) => {
                     acc[key] = idMap[oldNode.data.linkedNodes[key]] || oldNode.data.linkedNodes[key];
                     return acc;
                  }, {}),
                  parent: idMap[oldNode.data.parent] || oldNode.data.parent
                }
              };
            });

            const newTree = {
              rootNodeId: idMap[originalTree.rootNodeId],
              nodes: newNodes
            };

            actions.addNodeTree(newTree, parentId, index);
          } catch (err) {
            console.error("Error al pegar el elemento:", err);
          }
        }
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selected && selected !== 'ROOT') {
          e.preventDefault();
          Swal.fire({
            title: '¿Eliminar elemento?',
            text: '¿Estás seguro de que deseas eliminar el elemento seleccionado?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#9ca3af',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
            reverseButtons: true,
            customClass: {
              popup: 'rounded-2xl shadow-2xl font-sans text-sm'
            }
          }).then((result) => {
            if (result.isConfirmed) {
              actions.delete(selected);
            }
          });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [actions, selected]);

  return null;
};

const CatalogEditor = () => {
  const { uuid } = useParams();
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState(null);
  const [title, setTitle] = useState("");
  const [device, setDevice] = useState('desktop'); 
  const [zoom, setZoom] = useState(1);

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.25, 2));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.25, 0.25));
  const handleZoomReset = () => setZoom(1);

  useEffect(() => {
    const loadCatalog = async () => {
      try {
        const resp = await apiFetch(`catalogs/by-uuid/${uuid}`);
        if (resp.success && resp.data) {
          setCatalog(resp.data);
          setTitle(resp.data.name || "Mi Nuevo Catálogo Avanzado");
        } else {
          navigate('/catalogs');
        }
      } catch (error) {
        console.error(error);
        navigate('/catalogs');
      }
    };
    if (uuid) {
      loadCatalog();
    }
  }, [uuid, navigate]);

  const deviceWidths = {
    desktop: 'max-w-4xl',
    tablet: 'max-w-2xl',
    mobile: 'max-w-sm'
  };

  if (!catalog) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
      </div>
    );
  }

  // Parse layout_data
  let initialLayout = null;
  if (catalog.layout_data) {
    try {
      initialLayout = typeof catalog.layout_data === 'string' ? catalog.layout_data : JSON.stringify(catalog.layout_data);
    } catch (e) {
      console.error("Error parsing layout_data", e);
    }
  }

  const resolver = {
    Container,
    TextComponent,
    ButtonComponent,
    ImageComponent,
    ProductGridComponent,
    HeadingComponent,
    DividerComponent,
    SpacerComponent,
    VideoComponent,
    AccordionComponent,
    MapComponent,
    CarouselComponent,
    CheckoutComponent,
    PricingTableComponent,
    CountdownComponent,
    LottieComponent,
    NavbarComponent,
    IconComponent,
    GridComponent,
    SocialWidgetComponent
  };

  return (
    <CatalogEditorProvider catalog={catalog}>
      <div className="flex flex-col h-screen bg-[#f3f4f6] overflow-hidden font-sans">
        <Editor resolver={resolver}>
          <DeviceProvider device={device}>
          <CollabManager catalogId={catalog.id} />
          <EditorShortcuts />
          <Topbar title={title} setTitle={setTitle} device={device} setDevice={setDevice} catalog={catalog} />
          
          <div className="flex-1 relative flex flex-col bg-transparent overflow-hidden">
          <div className="flex flex-1 overflow-hidden">
            <Toolbox />
            
            <div className="flex-1 relative flex flex-col bg-transparent overflow-hidden">
              
              {/* Zoom Controls */}
              <div className="absolute bottom-6 right-6 flex items-center gap-1 bg-white/90 backdrop-blur-md p-1.5 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-200 z-40 transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.16)]">
                <button onClick={handleZoomOut} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-blue-600 transition-colors" title="Alejar">
                  <FiMinus size={18} />
                </button>
                <span className="text-sm font-bold w-12 text-center text-gray-700 tabular-nums">{Math.round(zoom * 100)}%</span>
                <button onClick={handleZoomIn} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-blue-600 transition-colors" title="Acercar">
                  <FiPlus size={18} />
                </button>
                <div className="w-px h-5 bg-gray-300 mx-1"></div>
                <button onClick={handleZoomReset} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-blue-600 transition-colors" title="Restablecer">
                  <FiMaximize size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto flex flex-col items-center custom-scrollbar">
                <div className="py-8 w-full flex justify-center min-h-full">
                  <div 
                    id="catalog-theme-root"
                    className={`${deviceWidths[device]} w-full bg-white shadow-2xl rounded-sm transition-all duration-300 ease-in-out origin-top`}
                    style={{ 
                      minHeight: 'calc(100vh - 120px)',
                      transform: `scale(${zoom})`,
                      marginBottom: `${zoom > 1 ? (zoom - 1) * 100 : 0}vh`
                    }}
                  >
                    {initialLayout && initialLayout !== "{}" ? (
                       <Frame data={initialLayout} />
                    ) : (
                       <Frame>
                         <Element is={Container} padding="20px" background="#ffffff" canvas>
                           {/* Canvas inicial vacío */}
                         </Element>
                       </Frame>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
            <Sidebar />
          </div>
          </div>
          </DeviceProvider>
        </Editor>
      </div>
    </CatalogEditorProvider>
  );
};

export default CatalogEditor;
