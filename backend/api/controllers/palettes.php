<?php
// backend/api/controllers/palettes.php
global $pdo, $method, $action, $parts;

$user = verifyToken();
if (!$user) {
    setResponse(401, false, null, "Acceso no autorizado.");
}

$user_id = $user['user_id'];

if ($method === 'GET') {
    if ($action === 'list') {
        $stmt = $pdo->prepare("SELECT * FROM palettes WHERE user_id = ? ORDER BY created_at DESC");
        $stmt->execute([$user_id]);
        $palettes = $stmt->fetchAll();
        
        // Convertir la columna colors (que era string) a array si aplica. 
        // Si no tenemos tabla json, devolvemos formato estándar
        // Para compatibilidad con CatalogList.jsx adaptaremos esto
        $normalizedPalettes = array_map(function($p) {
            return [
                'id' => $p['id'],
                'name' => $p['name'],
                'colors' => [
                    $p['primary_color'], 
                    $p['secondary_color'], 
                    $p['background_color'], 
                    $p['text_color']
                ]
            ];
        }, $palettes);

        setResponse(200, true, $normalizedPalettes);
    }
} else if ($method === 'POST') {
    if ($action === 'create') {
        $input = getJsonInput();
        $name = $input['name'] ?? 'Mi Paleta';
        $colors = $input['colors'] ?? ['#000000', '#ffffff', '#f4f4f4', '#333333'];
        
        $c1 = $colors[0] ?? '#000000';
        $c2 = $colors[1] ?? '#ffffff';
        $c3 = $colors[2] ?? '#f4f4f4';
        $c4 = $colors[3] ?? '#333333';

        $stmt = $pdo->prepare("INSERT INTO palettes (user_id, name, primary_color, secondary_color, background_color, text_color) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([$user_id, $name, $c1, $c2, $c3, $c4]);
        
        setResponse(201, true, ["id" => $pdo->lastInsertId()], "Paleta creada exitosamente.");
    }
}

setResponse(400, false, null, "Petición inválida.");
?>
