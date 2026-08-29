const globalPool = require('../config/db');

/**
 * Clase base para todos los modelos en arquitectura multitenant.
 * Cada instancia debe recibir el `pool` de conexión específico del tenant.
 */
class BaseTenantModel {
    /**
     * @param {string} tableName - Nombre de la tabla
     * @param {object} pool - Pool de conexión de mysql2 inyectado (req.tenant.pool)
     */
    constructor(tableName, pool) {
        if (!tableName) throw new Error("tableName is required");
        
        this.tableName = tableName;
        // Si no hay pool inyectado, usamos el global (útil para la fase de transición)
        this.pool = pool || globalPool;
    }

    /**
     * Ejecuta una consulta SQL en la base de datos del tenant
     */
    async execute(query, params = []) {
        return await this.pool.execute(query, params);
    }

    async query(query, params = []) {
        return await this.pool.query(query, params);
    }

    /**
     * Métodos CRUD genéricos opcionales (pueden ser sobrescritos por el modelo hijo)
     */
    async findById(id) {
        const [rows] = await this.execute(`SELECT * FROM ${this.tableName} WHERE id = ?`, [id]);
        return rows[0] || null;
    }

    async findAll() {
        const [rows] = await this.execute(`SELECT * FROM ${this.tableName}`);
        return rows;
    }

    async deleteById(id) {
        const [result] = await this.execute(`DELETE FROM ${this.tableName} WHERE id = ?`, [id]);
        return result.affectedRows > 0;
    }
}

module.exports = BaseTenantModel;
