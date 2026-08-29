<?php
// backend/api/controllers/public.php
// Este controlador no requiere autenticación
global $pdo, $method, $action, $parts;

if ($method === 'GET') {
    if ($action === 'catalogs') {
        $catalog_id = $parts[2] ?? null;
        if ($catalog_id) {
            $stmt = $pdo->prepare("SELECT * FROM catalogs WHERE id = ? AND is_public = 1");
            $stmt->execute([$catalog_id]);
            $catalog = $stmt->fetch();
            if ($catalog) {
                // Return also categories and products for a single call optimization
                $catStmt = $pdo->prepare("SELECT * FROM categories WHERE catalog_id = ?");
                $catStmt->execute([$catalog_id]);
                $categories = $catStmt->fetchAll();
                
                $prodStmt = $pdo->prepare("SELECT * FROM products WHERE catalog_id = ?");
                $prodStmt->execute([$catalog_id]);
                $products = $prodStmt->fetchAll();
                
                $catalog['categories'] = $categories;
                $catalog['products'] = $products;
                
                setResponse(200, true, $catalog);
            } else {
                setResponse(404, false, null, "Catálogo no encontrado.");
            }
        }
    }
}
setResponse(400, false, null, "Petición inválida.");
?>
