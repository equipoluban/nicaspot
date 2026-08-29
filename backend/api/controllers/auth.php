<?php
// backend/api/controllers/auth.php
global $pdo;

if ($method === 'POST') {
    $input = getJsonInput();
    
    if ($action === 'login') {
        $email = $input['email'] ?? '';
        $password = $input['password'] ?? '';
        
        if (empty($email) || empty($password)) {
            setResponse(400, false, null, "Email y contraseña requeridos.");
        }
        
        $stmt = $pdo->prepare("SELECT id, name, email, password_hash, role FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch();
        
        if ($user && password_verify($password, $user['password_hash'])) {
            $token = createToken($user['id'], $user['role']);
            
            // Guardar token en BD (opcional para control de sesiones activas)
            $updateStmt = $pdo->prepare("UPDATE users SET auth_token = ? WHERE id = ?");
            $updateStmt->execute([$token, $user['id']]);
            
            setResponse(200, true, [
                "token" => $token,
                "user" => [
                    "uid" => (string)$user['id'],
                    "email" => $user['email'],
                    "displayName" => $user['name'],
                    "role" => $user['role']
                ]
            ], "Login exitoso.");
        } else {
            setResponse(401, false, null, "Credenciales inválidas.");
        }
    } 
    else if ($action === 'register') {
        $name = $input['name'] ?? '';
        $email = $input['email'] ?? '';
        $password = $input['password'] ?? '';
        
        if (empty($name) || empty($email) || empty($password)) {
            setResponse(400, false, null, "Todos los campos son obligatorios.");
        }
        
        $hash = password_hash($password, PASSWORD_DEFAULT);
        
        try {
            $stmt = $pdo->prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'user')");
            $stmt->execute([$name, $email, $hash]);
            $userId = $pdo->lastInsertId();
            
            $token = createToken($userId, 'user');
            $updateStmt = $pdo->prepare("UPDATE users SET auth_token = ? WHERE id = ?");
            $updateStmt->execute([$token, $userId]);
            
            setResponse(201, true, [
                "token" => $token,
                "user" => [
                    "uid" => (string)$userId,
                    "email" => $email,
                    "displayName" => $name,
                    "role" => "user"
                ]
            ], "Registro exitoso.");
        } catch (\PDOException $e) {
            // Error 1062 es Duplicate entry para unique
            if ($e->errorInfo[1] == 1062) {
                setResponse(409, false, null, "El email ya está registrado.");
            }
            setResponse(500, false, null, "Error del servidor.");
        }
    }
}
setResponse(404, false, null, "Auth Endpoint no encontrado.");
?>
