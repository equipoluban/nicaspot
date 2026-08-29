import React, { useState } from 'react';
import { useEditor } from '@craftjs/core';
import { FiTrash2, FiSettings, FiFeather, FiSliders, FiMonitor, FiSmartphone, FiTablet } from 'react-icons/fi';
import Swal from 'sweetalert2';
import { useDevice } from '../../../context/DeviceContext';

const DEVICE_LABELS = {
  desktop: { label: 'Desktop', icon: FiMonitor, color: 'bg-primary/20 text-primary/90 border-primary/30' },
  tablet: { label: 'Tablet', icon: FiTablet, color: 'bg-purple-100 text-purple-700 border-purple-200' },
  mobile: { label: 'Móvil', icon: FiSmartphone, color: 'bg-green-100 text-green-700 border-green-200' },
};

export const Sidebar = () => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const [activeTab, setActiveTab] = useState('content'); // content, style, advanced
  const device = useDevice();
  const deviceInfo = DEVICE_LABELS[device] || DEVICE_LABELS.desktop;
  const DeviceIcon = deviceInfo.icon;

  const { active, related } = useEditor((state, query) => {
    let currentlySelectedNodeId = null;
    
    if (state.events.selected) {
      if (state.events.selected instanceof Set) {
        currentlySelectedNodeId = Array.from(state.events.selected)[0];
      } else {
        currentlySelectedNodeId = state.events.selected;
      }
    }

    let selected;

    if (currentlySelectedNodeId && state.nodes[currentlySelectedNodeId]) {
      selected = {
        id: currentlySelectedNodeId,
        name: state.nodes[currentlySelectedNodeId].data.name,
        settings: state.nodes[currentlySelectedNodeId].related && state.nodes[currentlySelectedNodeId].related.settings,
        isDeletable: query.node(currentlySelectedNodeId).isDeletable()
      };
    }

    return {
      active: selected
    }
  });

  const { actions: { delete: deleteNode } } = useEditor();

  const handleDelete = () => {
    if (!active || !active.id) return;

    Swal.fire({
      title: '¿Eliminar elemento?',
      text: `¿Estás seguro de que deseas eliminar "${active.name || 'este elemento'}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: 'var(--error)',
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
      customClass: {
        popup: 'rounded-2xl shadow-2xl font-sans text-sm'
      }
    }).then((result) => {
      if (result.isConfirmed) {
        deleteNode(active.id);
      }
    });
  };

  if (!active) {
    return null;
  }

  return (
    <div className="w-80 bg-white border-l border-gray-200 h-full flex flex-col overflow-y-auto shadow-xl z-[100]">
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center sticky top-0 z-10">
        <div className="flex flex-col gap-1 min-w-0">
          <h3 className="font-bold text-gray-800 text-sm truncate pr-2">Editar {active.name}</h3>
          {/* Badge de dispositivo activo */}
          <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border self-start ${deviceInfo.color}`}>
            <DeviceIcon size={10} />
            Editando para {deviceInfo.label}
          </span>
        </div>
        {active.isDeletable && (
          <button 
            onClick={handleDelete}
            className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded transition shadow-sm bg-white border border-gray-200 flex-shrink-0"
            title="Eliminar Componente"
          >
            <FiTrash2 size={16} />
          </button>
        )}
      </div>
      
      {/* Pestañas estilo Elementor */}
      <div className="flex border-b border-gray-200 bg-white sticky top-[73px] z-10">
        <button 
          onClick={() => setActiveTab('content')}
          className={`flex-1 py-3 text-xs font-bold flex flex-col items-center gap-1 ${activeTab === 'content' ? 'border-b-2 border-primary text-primary/90 bg-primary/10/30' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
        >
          <FiSettings size={14} />
          Contenido
        </button>
        <button 
          onClick={() => setActiveTab('style')}
          className={`flex-1 py-3 text-xs font-bold flex flex-col items-center gap-1 ${activeTab === 'style' ? 'border-b-2 border-primary text-primary/90 bg-primary/10/30' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
        >
          <FiFeather size={14} />
          Estilo
        </button>
        <button 
          onClick={() => setActiveTab('advanced')}
          className={`flex-1 py-3 text-xs font-bold flex flex-col items-center gap-1 ${activeTab === 'advanced' ? 'border-b-2 border-primary text-primary/90 bg-primary/10/30' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
        >
          <FiSliders size={14} />
          Avanzado
        </button>
      </div>

      <div className="p-4 flex-1 overflow-y-auto">
        {active.settings ? React.createElement(active.settings, { activeTab }) : (
          <p className="text-sm text-gray-500">Este componente no tiene propiedades para esta pestaña.</p>
        )}
      </div>
    </div>
  );
};
