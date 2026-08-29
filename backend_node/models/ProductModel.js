const BaseTenantModel = require('./BaseTenantModel');

class ProductModel extends BaseTenantModel {
    constructor(pool) {
        super('products', pool);
    }

    async countList(filterSql, countParams) {
        const [countRows] = await this.execute(`SELECT COUNT(*) as total FROM products p ${filterSql}`, countParams);
        return countRows[0].total;
    }

    async findList(filterSql, params) {
        const query = `
            SELECT p.*, c.name as category_name, cat.name as catalog_name 
            FROM products p 
            LEFT JOIN categories c ON p.category_id = c.id 
            LEFT JOIN catalogs cat ON p.catalog_id = cat.id
            ${filterSql} 
            ORDER BY p.created_at DESC 
            LIMIT ? OFFSET ?
        `;
        const [products] = await this.execute(query, params);
        return products;
    }

    async findOne(id, userId) {
        const [rows] = await this.execute("SELECT * FROM products WHERE id = ? AND user_id = ?", [id, userId]);
        return rows[0] || null;
    }

    async createProduct(userId, catalogId, name, description, price, originalPrice, isOffer, offerPrice, imageUrl, categoryId, status, stock) {
        const [result] = await this.execute(
            "INSERT INTO products (user_id, catalog_id, name, description, price, original_price, is_offer, offer_price, image_url, category_id, status, stock) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            [userId, catalogId, name, description, price, originalPrice, isOffer, offerPrice, imageUrl, categoryId, status, stock]
        );
        return result.insertId;
    }

    async updateProduct(id, userId, catalogId, name, description, price, originalPrice, isOffer, offerPrice, imageUrl, categoryId, status, stock) {
        await this.execute(
            "UPDATE products SET name=?, description=?, price=?, original_price=?, is_offer=?, offer_price=?, image_url=?, category_id=?, catalog_id=?, status=?, stock=? WHERE id=? AND user_id=?",
            [name, description, price, originalPrice, isOffer, offerPrice, imageUrl, categoryId, catalogId, status, stock, id, userId]
        );
    }

    async deleteProduct(id, userId) {
        const [result] = await this.execute("DELETE FROM products WHERE id = ? AND user_id = ?", [id, userId]);
        return result.affectedRows > 0;
    }

    async updateStock(id, userId, newStock) {
        await this.execute(
            "UPDATE products SET stock = ? WHERE id = ? AND user_id = ?",
            [newStock, id, userId]
        );
    }

    async logStockMovement(userId, productId, delta, currentStock, newStock, type, reference, notes) {
        await this.execute(
            `INSERT INTO stock_movements 
             (user_id, product_id, quantity, previous_stock, new_stock, type, reference, notes, created_by) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [userId, productId, delta, currentStock, newStock, type, reference, notes, userId]
        );
    }

    async getStockHistory(productId) {
        const [movements] = await this.execute(
            `SELECT sm.*, u.name as user_name 
             FROM stock_movements sm
             LEFT JOIN users u ON sm.created_by = u.id
             WHERE sm.product_id = ?
             ORDER BY sm.created_at DESC 
             LIMIT 100`,
            [productId]
        );
        return movements;
    }

    async getAllStockMovements(userId, limit, offset) {
        const [movements] = await this.execute(
            `SELECT sm.*, p.name as product_name, p.image_url as product_image
             FROM stock_movements sm
             JOIN products p ON sm.product_id = p.id
             WHERE p.user_id = ?
             ORDER BY sm.created_at DESC 
             LIMIT ? OFFSET ?`,
            [userId, limit, offset]
        );
        return movements;
    }
}

module.exports = ProductModel;
