import React, { useEffect, useRef } from 'react';
import { useEditor } from '@craftjs/core';
import { io } from 'socket.io-client';
import { v4 as uuidv4 } from 'uuid';
import { API_BASE_URL } from '../../../services/api';

const clientId = uuidv4();

export const CollabManager = ({ catalogId }) => {
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { query, actions } = useEditor();
  const socketRef = useRef(null);
  const lastEmittedLayout = useRef('');
  const isRemoteUpdate = useRef(false);

  useEffect(() => {
    if (!catalogId) return;

    // Conectar a Socket.io usando la misma base URL del API (removiendo /api si aplica)
    const serverUrl = API_BASE_URL.replace('/api', '');
    const socket = io(serverUrl);
    socketRef.current = socket;

    socket.on('connect', () => {
      void('CollabManager: Conectado a socket.io, uniéndose a la sala del catálogo', catalogId);
      socket.emit('join_catalog', catalogId);
    });

    socket.on('sync_layout', (data) => {
      if (data.clientId !== clientId && data.layoutData) {
        const currentLayout = query.serialize();
        // Solo actualizamos si realmente es diferente a lo que tenemos
        if (currentLayout !== data.layoutData) {
          isRemoteUpdate.current = true;
          lastEmittedLayout.current = data.layoutData;
          try {
            actions.deserialize(data.layoutData);
          } catch (e) {
            console.error("CollabManager: Error al deserializar layout remoto", e);
          }
          
          // Damos un pequeño buffer antes de permitir re-emitir
          setTimeout(() => {
            isRemoteUpdate.current = false;
          }, 200);
        }
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [catalogId, actions]);

  // Chequear cambios locales periódicamente para emitirlos
  useEffect(() => {
    if (!catalogId) return;

    const interval = setInterval(() => {
      if (isRemoteUpdate.current) return;
      if (!socketRef.current?.connected) return;

      const currentLayout = query.serialize();
      
      // Si el layout cambió localmente y no está vacío
      if (currentLayout !== lastEmittedLayout.current && currentLayout !== "{}" && currentLayout) {
        lastEmittedLayout.current = currentLayout;
        socketRef.current.emit('sync_layout', {
          catalogId,
          layoutData: currentLayout,
          clientId
        });
      }
    }, 1000); // Revisar cada segundo es razonable para sincronización sin saturar

    return () => clearInterval(interval);
  }, [catalogId, query]);

  return null; // Componente invisible
};
