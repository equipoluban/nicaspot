import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../../services/api';
import { FiX, FiSearch } from 'react-icons/fi';
import { useCatalogEditor } from '../../../context/CatalogEditorContext';

export const ProductSelectorModal = ({ isOpen, onClose, selectedIds = [], onSelectionChange, catalogId: propCatalogId, catalogUuid: propCatalogUuid }) => {
  const { catalogId: ctxCatalogId, catalogUuid: ctxCatalogUuid } = useCatalogEditor();
  const effectiveCatalogId = propCatalogId || ctxCatalogId;
  const effectiveCatalogUuid = propCatalogUuid || ctxCatalogUuid;

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const [localSelection, setLocalSelection] = useState(new Set(selectedIds));

  useEffect(() => {
    if (isOpen) {
      setLocalSelection(new Set(selectedIds));
      loadProducts();
    }
  }, [isOpen, selectedIds, effectiveCatalogId, effectiveCatalogUuid]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const catParam = effectiveCatalogId ? `&catalog_id=${effectiveCatalogId}` : effectiveCatalogUuid ? `&catalog_uuid=${effectiveCatalogUuid}` : '';
      const resp = await apiFetch(`products?limit=100${catParam}`);
      if (resp && resp.success && Array.isArray(resp.data)) {
        setProducts(resp.data);
      }
      
      const catResp = await apiFetch(`categories${catParam ? '?' + catParam.slice(1) : ''}`);
      if (catResp && catResp.success) {
        setCategories(catResp.data || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const toggleProduct = (id) => {
    const newSel = new Set(localSelection);
    if (newSel.has(id)) newSel.delete(id);
    else newSel.add(id);
    setLocalSelection(newSel);
  };

  const handleSave = () => {
    onSelectionChange(Array.from(localSelection));
    onClose();
  };

  if (!isOpen) return null;

  const filtered = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === '' || p.category_id?.toString() === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-[999999] flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl flex flex-col max-h-[90vh]">
        
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold">Seleccionar Productos ({localSelection.size})</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-black">
            <FiX size={24} />
          </button>
        </div>

        <div className="p-4 border-b bg-gray-50 flex gap-2">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-3 text-gray-400" />
            <input 
              type="text" 
              placeholder="Buscar productos..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md outline-none focus:border-primary"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select 
            className="w-48 border border-gray-300 rounded-md py-2 px-3 bg-white outline-none focus:border-primary text-sm"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">Todas las Categorías</option>
            {categories.map(c => (
              <option key={c.id} value={c.id.toString()}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <p className="text-center text-gray-500">Cargando...</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {filtered.map(p => (
                <div 
                  key={p.id} 
                  onClick={() => toggleProduct(p.id)}
                  className={`border rounded-lg p-2 cursor-pointer transition-all ${localSelection.has(p.id) ? 'border-primary bg-primary/10 ring-2 ring-primary/30' : 'hover:border-gray-400'}`}
                >
                  <div className="h-24 bg-gray-100 rounded-md mb-2 flex items-center justify-center overflow-hidden">
                    {p.image_url ? (
                      <img src={p.image_url} alt={p.name} className="object-cover w-full h-full" />
                    ) : (
                      <span className="text-gray-400 text-xs">Sin imagen</span>
                    )}
                  </div>
                  <p className="text-sm font-medium line-clamp-1">{p.name}</p>
                  <p className="text-primary font-bold text-xs">${p.price}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t flex justify-between items-center bg-gray-50">
          <button 
            onClick={() => setLocalSelection(new Set())}
            className="text-gray-600 text-sm hover:underline"
          >
            Limpiar selección
          </button>
          <div className="space-x-3">
            <button onClick={onClose} className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-100">Cancelar</button>
            <button onClick={handleSave} className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90">Confirmar</button>
          </div>
        </div>

      </div>
    </div>
  );
};
