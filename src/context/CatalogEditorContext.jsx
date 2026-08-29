import React, { createContext, useContext } from 'react';

const CatalogEditorContext = createContext(null);

export const CatalogEditorProvider = ({ catalog, children }) => {
  return (
    <CatalogEditorContext.Provider value={{ catalog, catalogId: catalog?.id, catalogUuid: catalog?.uuid }}>
      {children}
    </CatalogEditorContext.Provider>
  );
};

export const useCatalogEditor = () => {
  const context = useContext(CatalogEditorContext);
  return context || { catalog: null, catalogId: null, catalogUuid: null };
};
