const BaseTenantModel = require('./BaseTenantModel');

class CatalogModel extends BaseTenantModel {
    constructor(pool) {
        super('catalogs', pool);
    }

    async findByUser(userId) {
        const [rows] = await this.execute("SELECT * FROM catalogs WHERE user_id = ? ORDER BY created_at DESC", [userId]);
        return rows;
    }

    async findBySubdomain(subdomain) {
        const [rows] = await this.execute("SELECT id FROM catalogs WHERE subdomain = ?", [subdomain]);
        return rows[0] || null;
    }
    
    async checkNameExists(name) {
        const [rows] = await this.execute("SELECT id FROM catalogs WHERE name = ?", [name]);
        return rows.length > 0;
    }

    async createCatalog(userId, name, description, subdomain, themeId, whatsappNumber) {
        const [result] = await this.execute(
            "INSERT INTO catalogs (user_id, name, description, subdomain, theme_id, whatsapp_number, status) VALUES (?, ?, ?, ?, ?, ?, 'draft')",
            [userId, name, description, subdomain, themeId, whatsappNumber]
        );
        return result.insertId;
    }

    async findByUuid(uuid, userId) {
        const [rows] = await this.execute("SELECT * FROM catalogs WHERE uuid = ? AND user_id = ?", [uuid, userId]);
        return rows[0] || null;
    }

    async findByIdAndUser(id, userId) {
        const [rows] = await this.execute("SELECT * FROM catalogs WHERE id = ? AND user_id = ?", [id, userId]);
        return rows[0] || null;
    }

    async updateStatus(id, userId, status) {
        await this.execute("UPDATE catalogs SET status = ? WHERE id = ? AND user_id = ?", [status, id, userId]);
    }

    async saveLayout(id, layoutData, globalStyles) {
        await this.execute(
            "UPDATE catalogs SET layout_data = ?, global_styles = ? WHERE id = ?",
            [layoutData ? JSON.stringify(layoutData) : null, globalStyles ? JSON.stringify(globalStyles) : null, id]
        );
    }

    async saveVersion(catalogId, versionData, isPublished) {
        const [result] = await this.execute(
            "INSERT INTO catalog_versions (catalog_id, version_data, is_published) VALUES (?, ?, ?)",
            [catalogId, JSON.stringify(versionData), isPublished ? 1 : 0]
        );
        return result.insertId;
    }
    
    async publish(catalogId, userId) {
        // Simple helper to set status to published
        await this.updateStatus(catalogId, userId, 'published');
    }
    
    async deleteCatalog(id, userId) {
        // In a real database-per-tenant scenario, deleting a catalog means deleting its contents,
        // or just marking it as deleted if the user has multiple catalogs.
        const [result] = await this.execute("DELETE FROM catalogs WHERE id = ? AND user_id = ?", [id, userId]);
        return result.affectedRows > 0;
    }
}

module.exports = CatalogModel;
