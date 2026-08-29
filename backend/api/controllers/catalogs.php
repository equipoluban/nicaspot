<?php
// backend/api/controllers/catalogs.php
global $pdo, $method, $action, $parts;

$user = verifyToken();
if (!$user) {
    setResponse(401, false, null, "Acceso no autorizado.");
}
$user_id = $user['user_id'];

if ($method === 'GET') {
    if ($action === 'list') {
        // Mis catálogos
        $stmt = $pdo->prepare("SELECT * FROM catalogs WHERE user_id = ? ORDER BY created_at DESC");
        $stmt->execute([$user_id]);
        $catalogs = $stmt->fetchAll();
        setResponse(200, true, $catalogs);
    } 
    else if (!empty($action) && empty($parts[2])) {
        // Obtener un catálogo
        $stmt = $pdo->prepare("SELECT * FROM catalogs WHERE id = ? AND user_id = ?");
        $stmt->execute([$action, $user_id]);
        $catalog = $stmt->fetch();
        if ($catalog) setResponse(200, true, $catalog);
        else setResponse(404, false, null, "Catálogo no encontrado.");
    }
} 
else if ($method === 'POST') {
    if ($action === 'create') {
        $input = getJsonInput();
        $title = $input['title'] ?? 'Mi Catálogo';
        $desc = $input['description'] ?? '';
        $is_public = isset($input['is_public']) ? (int)$input['is_public'] : 1;
        $cover = $input['cover_image_url'] ?? null;
        $logo = $input['logo_url'] ?? null;
        $palette_id = $input['palette_id'] ?? null;
        
        $stmt = $pdo->prepare("INSERT INTO catalogs (user_id, palette_id, title, description, cover_image_url, logo_url, is_public) VALUES (?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$user_id, $palette_id, $title, $desc, $cover, $logo, $is_public]);
        
        $new_id = $pdo->lastInsertId();
        setResponse(201, true, ["id" => $new_id], "Catálogo creado.");
    }
}
else if ($method === 'PUT') {
    if (!empty($action)) {
        $input = getJsonInput();
        $catalog_id = $action;
        
        $title = $input['title'] ?? 'Mi Catálogo';
        $desc = $input['description'] ?? '';
        $is_public = isset($input['is_public']) ? (int)$input['is_public'] : 1;
        
        $stmt = $pdo->prepare("UPDATE catalogs SET title=?, description=?, is_public=? WHERE id=? AND user_id=?");
        $stmt->execute([$title, $desc, $is_public, $catalog_id, $user_id]);
        
        setResponse(200, true, null, "Catálogo actualizado.");
    }
}
else if ($method === 'DELETE') {
     if (!empty($action)) {
        $catalog_id = $action;
        $stmt = $pdo->prepare("DELETE FROM catalogs WHERE id=? AND user_id=?");
        $stmt->execute([$catalog_id, $user_id]);
        setResponse(200, true, null, "Catálogo eliminado.");
     }
}

setResponse(400, false, null, "Petición inválida.");
?>
