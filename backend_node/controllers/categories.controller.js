const pool = require('../config/db');

// Generar slug amigable a partir del nombre
const generateSlug = (name) => {
    return name
        .toString()
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
};

// Listar categorías del usuario autenticado
exports.list = async (req, res) => {
    try {
        const { catalog_id, search } = req.query;
        let query = `
            SELECT c.*, COUNT(p.id) as product_count
            FROM categories c
            LEFT JOIN products p ON p.category_id = c.id
            WHERE c.user_id = ?
        `;
        let params = [req.user.user_id];

        if (catalog_id) {
            query += " AND (c.catalog_id = ? OR c.catalog_id IS NULL)";
            params.push(catalog_id);
        }

        if (search) {
            query += " AND c.name LIKE ?";
            params.push(`%${search}%`);
        }

        query += " GROUP BY c.id ORDER BY c.name ASC";

        const [categories] = await pool.execute(query, params);

        res.status(200).json({
            success: true,
            message: "",
            data: categories
        });
    } catch (error) {
        console.error("Error al listar categorías:", error);
        res.status(500).json({ success: false, message: "Error del servidor al obtener categorías.", data: null });
    }
};

// Obtener una categoría por ID
exports.getOne = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            "SELECT * FROM categories WHERE id = ? AND user_id = ?",
            [req.params.id, req.user.user_id]
        );

        if (rows.length > 0) {
            res.status(200).json({ success: true, message: "", data: rows[0] });
        } else {
            res.status(404).json({ success: false, message: "Categoría no encontrada.", data: null });
        }
    } catch (error) {
        console.error("Error al obtener categoría:", error);
        res.status(500).json({ success: false, message: "Error del servidor.", data: null });
    }
};

// Crear nueva categoría
exports.create = async (req, res) => {
    try {
        const { name, description, catalog_id, image_url } = req.body;

        if (!name || name.trim() === '') {
            return res.status(400).json({ success: false, message: "El nombre de la categoría es obligatorio.", data: null });
        }

        const trimmedName = name.trim();
        const baseSlug = generateSlug(trimmedName);
        const uniqueSlug = `${baseSlug}-${Date.now()}`;

        const [result] = await pool.execute(
            "INSERT INTO categories (user_id, catalog_id, name, slug, description, image_url) VALUES (?, ?, ?, ?, ?, ?)",
            [
                req.user.user_id,
                catalog_id || null,
                trimmedName,
                uniqueSlug,
                description || null,
                image_url || null
            ]
        );

        const newCategory = {
            id: result.insertId,
            user_id: req.user.user_id,
            catalog_id: catalog_id || null,
            name: trimmedName,
            slug: uniqueSlug,
            description: description || null,
            image_url: image_url || null,
            product_count: 0
        };

        res.status(201).json({
            success: true,
            message: "Categoría creada correctamente.",
            data: newCategory
        });
    } catch (error) {
        console.error("Error al crear categoría:", error);
        res.status(500).json({ success: false, message: "Error al crear la categoría.", data: null });
    }
};

// Actualizar categoría existente
exports.update = async (req, res) => {
    try {
        const categoryId = req.params.id;
        const { name, description, catalog_id, image_url } = req.body;

        if (!name || name.trim() === '') {
            return res.status(400).json({ success: false, message: "El nombre de la categoría es obligatorio.", data: null });
        }

        const trimmedName = name.trim();

        const [result] = await pool.execute(
            "UPDATE categories SET name = ?, description = ?, catalog_id = ?, image_url = ? WHERE id = ? AND user_id = ?",
            [
                trimmedName,
                description || null,
                catalog_id || null,
                image_url || null,
                categoryId,
                req.user.user_id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Categoría no encontrada o sin permisos.", data: null });
        }

        res.status(200).json({
            success: true,
            message: "Categoría actualizada correctamente.",
            data: { id: parseInt(categoryId), name: trimmedName, description, catalog_id, image_url }
        });
    } catch (error) {
        console.error("Error al actualizar categoría:", error);
        res.status(500).json({ success: false, message: "Error al actualizar la categoría.", data: null });
    }
};

// Eliminar categoría
exports.delete = async (req, res) => {
    try {
        const categoryId = req.params.id;

        // Desvincular productos asociados a esta categoría
        await pool.execute(
            "UPDATE products SET category_id = NULL WHERE category_id = ? AND user_id = ?",
            [categoryId, req.user.user_id]
        );

        // Eliminar la categoría
        const [result] = await pool.execute(
            "DELETE FROM categories WHERE id = ? AND user_id = ?",
            [categoryId, req.user.user_id]
        );

        if (result.affectedRows > 0) {
            res.status(200).json({ success: true, message: "Categoría eliminada y productos desvinculados correctamente.", data: null });
        } else {
            res.status(404).json({ success: false, message: "Categoría no encontrada.", data: null });
        }
    } catch (error) {
        console.error("Error al eliminar categoría:", error);
        res.status(500).json({ success: false, message: "Error al eliminar la categoría.", data: null });
    }
};
