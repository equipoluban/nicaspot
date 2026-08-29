const ProductModel = require('../models/ProductModel');
const { invalidateByPrefix } = require('../config/cache');

// Obtener todos los productos del usuario con paginación y filtros
exports.list = async (req, res) => {
    try {
        const { search, category_id, catalog_id, catalog_uuid, is_offer, page = 1, limit = 50 } = req.query;
        const offset = (page - 1) * limit;
        
        let filterSql = " WHERE p.user_id = ?";
        let countParams = [req.user.user_id];
        let params = [req.user.user_id];

        let targetCatalogId = catalog_id;

        const productModel = new ProductModel(req.tenant ? req.tenant.pool : null);

        if (catalog_uuid && (!targetCatalogId || targetCatalogId === 'all')) {
            const [catRows] = await productModel.query("SELECT id FROM catalogs WHERE uuid = ?", [catalog_uuid]);
            if (catRows.length > 0) {
                targetCatalogId = catRows[0].id;
            }
        }
        
        if (targetCatalogId && targetCatalogId !== 'all') {
            filterSql += " AND p.catalog_id = ?";
            countParams.push(parseInt(targetCatalogId));
            params.push(parseInt(targetCatalogId));
        }

        if (search) {
            filterSql += " AND p.name LIKE ?";
            countParams.push(`%${search}%`);
            params.push(`%${search}%`);
        }
        if (category_id) {
            filterSql += " AND p.category_id = ?";
            countParams.push(category_id);
            params.push(category_id);
        }
        if (is_offer === 'true') {
            filterSql += " AND p.is_offer = 1";
        }
        
        // Count total
        const total = await productModel.countList(filterSql, countParams);
        
        params.push(parseInt(limit), parseInt(offset));
        const products = await productModel.findList(filterSql, params);
        
        res.status(200).json({ 
            success: true, 
            message: "", 
            data: products,
            meta: { total, page: parseInt(page), limit: parseInt(limit) }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

exports.getOne = async (req, res) => {
    try {
        const productModel = new ProductModel(req.tenant ? req.tenant.pool : null);
        const product = await productModel.findOne(req.params.id, req.user.user_id);
        if (product) {
            res.status(200).json({ success: true, message: "", data: product });
        } else {
            res.status(404).json({ success: false, message: "Producto no encontrado.", data: null });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

exports.create = async (req, res) => {
    try {
        const { name, description, price, original_price, is_offer, offer_price, image_url, category_id, catalog_id, status, stock } = req.body;
        
        const cleanCategoryId = category_id && category_id !== '' && category_id !== 'null' ? parseInt(category_id) : null;
        const cleanCatalogId = catalog_id && catalog_id !== '' && catalog_id !== 'null' ? parseInt(catalog_id) : null;

        const productModel = new ProductModel(req.tenant ? req.tenant.pool : null);
        const insertId = await productModel.createProduct(
            req.user.user_id, cleanCatalogId, name, description || '', price || 0, original_price || null, is_offer ? 1 : 0, offer_price || null, image_url || null, cleanCategoryId, status || 'available', stock !== undefined && stock !== '' ? stock : 0
        );
        
        res.status(201).json({ success: true, message: "Producto creado.", data: { id: insertId } });

        // Invalidate public products cache
        invalidateByPrefix('public_products');
        invalidateByPrefix('public_catalog');
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

exports.update = async (req, res) => {
    try {
        const product_id = req.params.id;
        const { name, description, price, original_price, is_offer, offer_price, image_url, category_id, catalog_id, status, stock } = req.body;
        
        const cleanCategoryId = category_id && category_id !== '' && category_id !== 'null' ? parseInt(category_id) : null;
        const cleanCatalogId = catalog_id && catalog_id !== '' && catalog_id !== 'null' ? parseInt(catalog_id) : null;

        const productModel = new ProductModel(req.tenant ? req.tenant.pool : null);
        await productModel.updateProduct(
            product_id, req.user.user_id, cleanCatalogId, name, description, price, original_price, is_offer ? 1 : 0, offer_price, image_url, cleanCategoryId, status, stock !== undefined && stock !== '' ? stock : 0
        );
        
        res.status(200).json({ success: true, message: "Producto actualizado.", data: null });

        // Invalidate public products cache
        invalidateByPrefix('public_products');
        invalidateByPrefix('public_catalog');
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

exports.delete = async (req, res) => {
    try {
        const product_id = req.params.id;
        const productModel = new ProductModel(req.tenant ? req.tenant.pool : null);
        const deleted = await productModel.deleteProduct(product_id, req.user.user_id);
        
        if (deleted) {
            res.status(200).json({ success: true, message: "Producto eliminado.", data: null });
            // Invalidate public products cache
            invalidateByPrefix('public_products');
            invalidateByPrefix('public_catalog');
        } else {
            res.status(404).json({ success: false, message: "Producto no encontrado.", data: null });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

// Ajuste rápido de inventario (Reabastecimiento +, Salida externa -, Corrección =)
exports.adjustStock = async (req, res) => {
    try {
        const productId = req.params.id;
        const userId = req.user.user_id;
        const { type, quantity, notes, reference } = req.body;

        const numQty = parseInt(quantity);
        if (isNaN(numQty) || numQty < 0) {
            return res.status(400).json({ success: false, message: "La cantidad debe ser un número entero mayor o igual a 0." });
        }

        const productModel = new ProductModel(req.tenant ? req.tenant.pool : null);
        const product = await productModel.findOne(productId, userId);

        if (!product) {
            return res.status(404).json({ success: false, message: "Producto no encontrado o no pertenece a tu cuenta." });
        }

        const currentStock = product.stock !== null && product.stock !== undefined ? parseInt(product.stock) : 0;
        let newStock = currentStock;
        let delta = 0;
        let movementType = type || 'adjustment';
        let defaultRef = 'Ajuste Manual';

        if (movementType === 'restock' || movementType === 'purchase' || movementType === 'return') {
            delta = numQty;
            newStock = currentStock + delta;
            defaultRef = movementType === 'restock' ? 'Reabastecimiento de Stock' : 'Devolución / Entrada';
        } else if (movementType === 'external_sale' || movementType === 'sale' || movementType === 'damage') {
            delta = -numQty;
            newStock = Math.max(0, currentStock + delta);
            defaultRef = movementType === 'external_sale' ? 'Venta Externa (Fuera de Catálogo)' : 'Salida / Merma';
        } else if (movementType === 'adjustment') {
            newStock = numQty;
            delta = newStock - currentStock;
            defaultRef = 'Corrección / Conteo Físico';
        } else {
            return res.status(400).json({ success: false, message: "Tipo de movimiento no válido." });
        }

        // Actualizar stock en products
        await productModel.updateStock(productId, userId, newStock);

        // Registrar en stock_movements
        await productModel.logStockMovement(userId, productId, delta, currentStock, newStock, movementType, reference || defaultRef, notes || '');

        // Invalidar caché pública
        invalidateByPrefix('public_products');
        invalidateByPrefix('public_catalog');

        // Emitir evento WebSocket si está configurado
        if (req.io) {
            req.io.emit('stock_updated', {
                productId: parseInt(productId),
                newStock,
                quantityChanged: delta
            });
        }

        res.status(200).json({
            success: true,
            message: `Stock actualizado con éxito (${currentStock} ➔ ${newStock} uds).`,
            data: {
                product_id: parseInt(productId),
                previous_stock: currentStock,
                new_stock: newStock,
                delta,
                type: movementType
            }
        });
    } catch (error) {
        console.error("Error en adjustStock:", error);
        res.status(500).json({ success: false, message: "Error al actualizar el inventario.", error: error.message });
    }
};

// Historial de movimientos de un producto específico
exports.getStockHistory = async (req, res) => {
    try {
        const productId = req.params.id;
        const userId = req.user.user_id;

        const productModel = new ProductModel(req.tenant ? req.tenant.pool : null);
        const prod = await productModel.findOne(productId, userId);

        if (!prod) {
            return res.status(404).json({ success: false, message: "Producto no encontrado." });
        }

        const movements = await productModel.getStockHistory(productId);

        res.status(200).json({
            success: true,
            data: {
                product: prod,
                movements
            }
        });
    } catch (error) {
        console.error("Error en getStockHistory:", error);
        res.status(500).json({ success: false, message: "Error al obtener historial de stock." });
    }
};

// Historial general de movimientos del usuario
exports.getAllStockMovements = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { limit = 100, page = 1 } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);

        const productModel = new ProductModel(req.tenant ? req.tenant.pool : null);
        const movements = await productModel.getAllStockMovements(userId, parseInt(limit), parseInt(offset));

        res.status(200).json({
            success: true,
            data: movements
        });
    } catch (error) {
        console.error("Error en getAllStockMovements:", error);
        res.status(500).json({ success: false, message: "Error al obtener movimientos de inventario." });
    }
};
