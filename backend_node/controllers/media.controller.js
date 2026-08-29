const multer = require('multer');
const pool = require('../config/db');
const axios = require('axios');
const FormData = require('form-data');

// Multer memory storage 
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    const allowedExtensions = /jpeg|jpg|png|webp|gif|svg/i;
    const isMimeTypeValid = allowedExtensions.test(file.mimetype);

    if (isMimeTypeValid) {
        return cb(null, true);
    } else {
        cb(new Error("Solo se permiten imágenes (jpeg, jpg, png, webp, gif, svg)"), false);
    }
};

const upload = multer({ 
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // Límite 10MB
}).single('file');

// Registrar una URL de imagen subida (por ejemplo desde Firebase Storage o externa) en la galería del usuario
exports.registerMedia = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { 
            file_path, 
            original_name, 
            thumbnail_path, 
            medium_path, 
            file_size, 
            mime_type, 
            alt_text, 
            category 
        } = req.body;

        if (!file_path) {
            return res.status(400).json({ success: false, message: "La URL de la imagen (file_path) es obligatoria." });
        }

        // Verificar si ya existe en la galería de este usuario
        const [existing] = await pool.execute(
            'SELECT * FROM media WHERE user_id = ? AND file_path = ?',
            [userId, file_path]
        );

        if (existing.length > 0) {
            return res.status(200).json({
                success: true,
                message: "Imagen ya registrada en la galería.",
                data: existing[0]
            });
        }

        const filename = original_name || file_path.split('/').pop().split('?')[0];

        const [result] = await pool.execute(
            `INSERT INTO media (user_id, filename, original_name, file_path, thumbnail_path, medium_path, file_size, mime_type, alt_text, category) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                filename,
                original_name || filename,
                file_path,
                thumbnail_path || file_path,
                medium_path || file_path,
                file_size || 0,
                mime_type || 'image/webp',
                alt_text || original_name || '',
                category || 'general'
            ]
        );

        const insertedMedia = {
            id: result.insertId,
            user_id: userId,
            filename: filename,
            original_name: original_name || filename,
            file_path: file_path,
            thumbnail_path: thumbnail_path || file_path,
            medium_path: medium_path || file_path,
            file_size: file_size || 0,
            mime_type: mime_type || 'image/webp',
            alt_text: alt_text || original_name || '',
            category: category || 'general',
            uploaded_at: new Date()
        };

        res.status(201).json({
            success: true,
            message: "Imagen registrada en la galería de medios.",
            data: insertedMedia
        });
    } catch (error) {
        console.error("Error al registrar medio:", error);
        res.status(500).json({ success: false, message: "Error interno al guardar en galería.", data: null });
    }
};

// Subida directa de archivo vía multipart (con fallback a ImgBB si está configurado)
exports.uploadFile = (req, res) => {
    upload(req, res, async function (err) {
        if (err) {
            return res.status(400).json({ success: false, message: err.message || "Error al subir archivo", data: null });
        }

        if (!req.file) {
            return res.status(400).json({ success: false, message: "No se ha enviado ningún archivo.", data: null });
        }

        try {
            const userId = req.user.user_id;
            const apiKey = process.env.IMGBB_API_KEY;

            if (apiKey) {
                // Convertir buffer a base64
                const base64Image = req.file.buffer.toString('base64');
                
                // Crear FormData para Axios
                const form = new FormData();
                form.append('image', base64Image);

                // Enviar a ImgBB
                const response = await axios.post(`https://api.imgbb.com/1/upload?key=${apiKey}`, form, {
                    headers: form.getHeaders()
                });

                if (response.data && response.data.success) {
                    const imgData = response.data.data;
                    const originalPath = imgData.url;
                    const mediumPath = imgData.medium?.url || imgData.url;
                    const thumbnailPath = imgData.thumb?.url || imgData.url;
                    const filename = imgData.id;

                    const [result] = await pool.execute(
                        `INSERT INTO media (user_id, filename, original_name, file_path, medium_path, thumbnail_path, file_size, mime_type, alt_text, category) 
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                        [
                            userId, 
                            filename, 
                            req.file.originalname, 
                            originalPath, 
                            mediumPath, 
                            thumbnailPath, 
                            req.file.size || 0, 
                            req.file.mimetype,
                            req.file.originalname.split('.')[0],
                            req.body.category || 'general'
                        ]
                    );

                    return res.status(200).json({ 
                        success: true, 
                        message: "Archivo subido correctamente.", 
                        data: {
                            id: result.insertId,
                            filename: filename,
                            original_name: req.file.originalname,
                            file_path: originalPath,
                            medium_path: mediumPath,
                            thumbnail_path: thumbnailPath,
                            file_size: req.file.size || 0,
                            mime_type: req.file.mimetype
                        } 
                    });
                }
            }

            return res.status(400).json({ 
                success: false, 
                message: "Por favor use la subida optimizada a Firebase Storage integrada en el panel." 
            });

        } catch (processError) {
            console.error("Error al procesar la imagen:", processError.response?.data || processError.message);
            res.status(500).json({ success: false, message: "Error interno al guardar imagen.", data: null });
        }
    });
};

// Obtener medios de la galería del usuario
exports.getMedia = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { search, category, page = 1, limit = 60 } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);

        let query = 'SELECT * FROM media WHERE user_id = ?';
        let countQuery = 'SELECT COUNT(*) as count FROM media WHERE user_id = ?';
        let params = [userId];
        let countParams = [userId];

        if (search) {
            query += ' AND (original_name LIKE ? OR alt_text LIKE ?)';
            countQuery += ' AND (original_name LIKE ? OR alt_text LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
            countParams.push(`%${search}%`, `%${search}%`);
        }

        if (category && category !== 'all') {
            query += ' AND category = ?';
            countQuery += ' AND category = ?';
            params.push(category);
            countParams.push(category);
        }

        query += ' ORDER BY uploaded_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), parseInt(offset));

        const [rows] = await pool.query(query, params);
        const [totalRows] = await pool.query(countQuery, countParams);
        
        res.status(200).json({
            success: true,
            data: rows,
            pagination: {
                total: totalRows[0].count,
                page: parseInt(page),
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        console.error("Error al obtener galería de medios:", error);
        res.status(500).json({ success: false, message: "Error al obtener medios" });
    }
};

// Eliminar medio
exports.deleteMedia = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.user_id;

        const [rows] = await pool.execute('SELECT * FROM media WHERE id = ? AND user_id = ?', [id, userId]);
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: "Medio no encontrado o sin acceso" });
        }

        const media = rows[0];

        // Verificar si la imagen se usa como logo o portada en algún catálogo
        const [catalogRows] = await pool.execute(
            `SELECT name FROM catalogs WHERE user_id = ? AND (
                logo_url IN (?, ?, ?) OR 
                cover_image_url IN (?, ?, ?)
            )`,
            [
                userId, 
                media.file_path, media.medium_path || '', media.thumbnail_path || '',
                media.file_path, media.medium_path || '', media.thumbnail_path || ''
            ]
        );

        if (catalogRows.length > 0) {
            const catalogNames = catalogRows.map(c => c.name).join(', ');
            return res.status(400).json({ 
                success: false, 
                message: `No se puede eliminar. Esta imagen se está usando como portada o logo en el catálogo: "${catalogNames}". Por favor, cambia la imagen en la configuración del catálogo primero.` 
            });
        }

        // Eliminar de la base de datos
        await pool.execute('DELETE FROM media WHERE id = ? AND user_id = ?', [id, userId]);
        
        res.status(200).json({ success: true, message: "Imagen eliminada de la galería." });
    } catch (error) {
        console.error("Error al eliminar medio:", error);
        res.status(500).json({ success: false, message: "Error al eliminar" });
    }
};
