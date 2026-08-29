<?php
// backend/api/controllers/users.php
global $pdo, $method, $action, $parts;

$user = verifyToken();
if (!$user) {
    setResponse(401, false, null, "Acceso no autorizado.");
}

// Solo admin puede ver la lista de todos
if ($method === 'GET') {
    if ($action === 'list') {
        if ($user['role'] !== 'admin') {
            setResponse(403, false, null, "Permisos insuficientes. Sólo administradores pueden ver todos los usuarios.");
        }
        $stmt = $pdo->prepare("SELECT id, name, email, phone, role, status, profile_image_url as profileImageUrl, subscription, subscription_history as subscriptionHistory, created_at FROM users");
        $stmt->execute();
        $users = $stmt->fetchAll();
        
        // Decodificamos los campos JSON para el frontend
        foreach ($users as &$u) {
            $u['subscription'] = $u['subscription'] ? json_decode($u['subscription'], true) : null;
            $u['subscriptionHistory'] = $u['subscriptionHistory'] ? json_decode($u['subscriptionHistory'], true) : [];
        }
        setResponse(200, true, $users);
    }
    
    if ($action === 'me') {
        $stmt = $pdo->prepare("SELECT id, name, email, phone, role, status, profile_image_url as profileImageUrl, subscription, subscription_history as subscriptionHistory, created_at FROM users WHERE id = ?");
        $stmt->execute([$user['user_id']]);
        $data = $stmt->fetch();
        
        if ($data) {
            $data['subscription'] = $data['subscription'] ? json_decode($data['subscription'], true) : null;
            $data['subscriptionHistory'] = $data['subscriptionHistory'] ? json_decode($data['subscriptionHistory'], true) : [];
            setResponse(200, true, $data);
        } else {
            setResponse(404, false, null, "Usuario no encontrado.");
        }
    }
}
else if ($method === 'POST') {
    // Cambiar contraseña
    if ($action === 'change-password') {
        $input = getJsonInput();
        $current = $input['currentPassword'] ?? '';
        $new = $input['newPassword'] ?? '';
        
        $stmt = $pdo->prepare("SELECT password_hash FROM users WHERE id = ?");
        $stmt->execute([$user['user_id']]);
        $u = $stmt->fetch();
        
        if ($u && password_verify($current, $u['password_hash'])) {
            $new_hash = password_hash($new, PASSWORD_BCRYPT);
            $stmt = $pdo->prepare("UPDATE users SET password_hash = ? WHERE id = ?");
            $stmt->execute([$new_hash, $user['user_id']]);
            setResponse(200, true, null, "Contraseña actualizada correctamente.");
        } else {
            setResponse(401, false, null, "Contraseña actual incorrecta.");
        }
    }

    // Crear usuario (Admin o Registro)
    if ($action === 'create') {
        if ($user['role'] !== 'admin') {
            setResponse(403, false, null, "Solo administradores pueden crear usuarios.");
        }
        $input = getJsonInput();
        $name = $input['name'] ?? '';
        $email = $input['email'] ?? '';
        $password = $input['password'] ?? '';
        $role = $input['role'] ?? 'customer';
        $phone = $input['phone'] ?? '';
        $profileImageUrl = $input['profileImageUrl'] ?? null;

        if (empty($name) || empty($email) || empty($password)) {
            setResponse(400, false, null, "Datos insuficientes.");
        }

        $hash = password_hash($password, PASSWORD_BCRYPT);
        
        try {
            $stmt = $pdo->prepare("INSERT INTO users (name, email, password_hash, phone, role, profile_image_url) VALUES (?, ?, ?, ?, ?, ?)");
            $stmt->execute([$name, $email, $hash, $phone, $role, $profileImageUrl]);
            setResponse(201, true, ["id" => $pdo->lastInsertId()], "Usuario creado exitosamente.");
        } catch (PDOException $e) {
            if ($e->errorInfo[1] == 1062) setResponse(409, false, null, "El email ya existe.");
            setResponse(500, false, null, "Error del servidor.");
        }
    }
}
else if ($method === 'PUT') {
    $target_user_id = $parts[1] ?? ($parts[2] ?? null); // Ajustar según ruteo
    if (!$target_user_id || $target_user_id === 'update') $target_user_id = $parts[2];

    if ($user['user_id'] != $target_user_id && $user['role'] !== 'admin') {
        setResponse(403, false, null, "No puedes modificar este usuario.");
    }
    
    $input = getJsonInput();

    // Caso Update Básico/Perfil
    if ($action === 'update') {
        $name = $input['name'] ?? null;
        $email = $input['email'] ?? null;
        $phone = $input['phone'] ?? null;
        $role = $input['role'] ?? null;
        $status = $input['status'] ?? null;
        $profileImageUrl = $input['profileImageUrl'] ?? null;

        $fields = [];
        $params = [];

        if ($name) { $fields[] = "name = ?"; $params[] = $name; }
        if ($email) { $fields[] = "email = ?"; $params[] = $email; }
        if ($phone !== null) { $fields[] = "phone = ?"; $params[] = $phone; }
        if ($role && $user['role'] === 'admin') { $fields[] = "role = ?"; $params[] = $role; }
        if ($status !== null && $user['role'] === 'admin') { $fields[] = "status = ?"; $params[] = $status === 'suspended' ? 'suspended' : 'active'; }
        if ($profileImageUrl) { $fields[] = "profile_image_url = ?"; $params[] = $profileImageUrl; }

        if (empty($fields)) setResponse(400, false, null, "Nada que actualizar.");

        $params[] = $target_user_id;
        $stmt = $pdo->prepare("UPDATE users SET " . implode(", ", $fields) . " WHERE id = ?");
        $stmt->execute($params);
        setResponse(200, true, null, "Usuario actualizado.");
    }
    
    // Caso Suscripción
    if ($action === 'subscription') {
        if ($user['role'] !== 'admin') setResponse(403, false, null, "Solo administradores.");
        
        $subscription = $input['subscription'] ?? null;
        $history = $input['history'] ?? null;

        $stmt = $pdo->prepare("UPDATE users SET subscription = ?, subscription_history = ? WHERE id = ?");
        $stmt->execute([json_encode($subscription), json_encode($history), $target_user_id]);
        setResponse(200, true, null, "Suscripción actualizada.");
    }
}
else if ($method === 'DELETE') {
    $target_user_id = $parts[1] ?? $parts[2]; 
    if ($user['role'] !== 'admin') setResponse(403, false, null, "Solo admms.");
    
    // Evitar auto-eliminarse
    if ($user['user_id'] == $target_user_id) setResponse(400, false, null, "No puedes eliminarte a ti mismo.");

    $stmt = $pdo->prepare("DELETE FROM users WHERE id = ?");
    $stmt->execute([$target_user_id]);
    setResponse(200, true, null, "Usuario eliminado permanentemente.");
}

setResponse(400, false, null, "Petición inválida.");
?>
