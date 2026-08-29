<?php
// backend/api/controllers/notifications.php
global $pdo, $method, $action, $parts;

$user = verifyToken();
if (!$user) {
    setResponse(401, false, null, "Acceso no autorizado.");
}

if ($method === 'GET') {
    // Listar mis notificaciones
    $stmt = $pdo->prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50");
    $stmt->execute([$user['user_id']]);
    setResponse(200, true, $stmt->fetchAll());
}
else if ($method === 'POST') {
    // Crear notificación (Admin)
    if ($action === 'create') {
        if ($user['role'] !== 'admin') setResponse(403, false, null, "Solo administradores.");
        
        $input = getJsonInput();
        $target_user_id = $input['userId'] ?? null;
        $message = $input['message'] ?? '';
        $title = $input['title'] ?? 'Notificación';
        
        if (!$target_user_id) setResponse(400, false, null, "Falta destinatario.");

        $full_message = "[$title] $message";

        $stmt = $pdo->prepare("INSERT INTO notifications (user_id, message, type) VALUES (?, ?, 'info')");
        $stmt->execute([$target_user_id, $full_message]);
        
        setResponse(201, true, null, "Notificación enviada.");
    }
}
?>
