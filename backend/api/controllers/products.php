<?php
// backend/api/controllers/products.php
global $pdo, $method, $action, $parts;

$user = verifyToken();
if (!$user) {
    setResponse(401, false, null, "Acceso no autorizado.");
}

// Helper para asegurar que el catálogo pertenece al usuario
function verifyCatalogOwnership($catalog_id, $user_id, $pdo) {
    $stmt = $pdo->prepare("SELECT id FROM catalogs WHERE id = ? AND user_id = ?");
    $stmt->execute([$catalog_id, $user_id]);
    if (!$stmt->fetch()) {
        setResponse(403, false, null, "No tienes permiso para modificar este catálogo.");
    }
}

if ($method === 'GET') {
     // Obtener lista de productos por catálogo (requiere token para gestionarlos)
     if ($action === 'list' && !empty($parts[2])) {
         $catalog_id = $parts[2];
         verifyCatalogOwnership($catalog_id, $user['user_id'], $pdo);
         
         $stmt = $pdo->prepare("SELECT * FROM products WHERE catalog_id = ?");
         $stmt->execute([$catalog_id]);
         setResponse(200, true, $stmt->fetchAll());
     }
} 
else if ($method === 'POST') {
    if ($action === 'create') {
        $input = getJsonInput();
        $catalog_id = $input['catalog_id'] ?? null;
        verifyCatalogOwnership($catalog_id, $user['user_id'], $pdo);
        
        $category_id = $input['category_id'] ?? null;
        $name = $input['name'] ?? 'Nuevo Producto';
        $desc = $input['description'] ?? '';
        $price = $input['price'] ?? 0.00;
        $image_url = $input['image_url'] ?? null;
        
        $stmt = $pdo->prepare("INSERT INTO products (catalog_id, category_id, name, description, price, image_url) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([$catalog_id, $category_id, $name, $desc, $price, $image_url]);
        setResponse(201, true, ["id" => $pdo->lastInsertId()], "Producto creado.");
    }
}
else if ($method === 'DELETE') {
    // Ej: /products/delete/{product_id}
    if ($action === 'delete' && !empty($parts[2])) {
        $product_id = $parts[2];
        
        // Verificar dueño
        $stmt = $pdo->prepare("SELECT catalog_id FROM products WHERE id = ?");
        $stmt->execute([$product_id]);
        $prod = $stmt->fetch();
        if($prod) {
             verifyCatalogOwnership($prod['catalog_id'], $user['user_id'], $pdo);
             $delStmt = $pdo->prepare("DELETE FROM products WHERE id = ?");
             $delStmt->execute([$product_id]);
             setResponse(200, true, null, "Producto eliminado.");
        }
        setResponse(404, false, null, "Producto no encontrado.");
    }
}

setResponse(400, false, null, "Petición inválida.");
?>
