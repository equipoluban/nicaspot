<?php
require_once 'backend/config/db.php';
global $pdo;

$hash = password_hash('admin123', PASSWORD_BCRYPT);
try {
    $stmt = $pdo->prepare("UPDATE users SET password_hash = ? WHERE email = 'admin@nicaspot.com'");
    $stmt->execute([$hash]);
    echo "Contraseña actualizada a admin123 con exito. Hash: " . $hash;
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
