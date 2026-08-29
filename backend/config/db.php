<?php
// backend/config/db.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$host = '127.0.0.1';
$db   = 'nicaspot_db';
$user = 'root'; // Usuario por defecto de XAMPP
$pass = ''; // Contraseña por defecto de XAMPP (vacía)
$port = '3308'; // Puerto configurado por el usuario
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;port=$port;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false, // Para proteger verdaderamente contra SQLi
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Error de conexión a la base de datos", "details" => $e->getMessage()]);
    exit();
}

// Función auxiliar para obtener datos POST (JSON)
function getJsonInput() {
    return json_decode(file_get_contents('php://input'), true);
}

// Función auxiliar para crear y validar JWT rudimentario (sin Composer)
function createToken($user_id, $role) {
    $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
    $payload = json_encode(['user_id' => $user_id, 'role' => $role, 'exp' => time() + (86400 * 30)]); // 30 días
    $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));
    $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($payload));
    $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, 'SUPER_SECRET_NICASPOT_KEY', true); // CLAVE SECRETA QUEMADA (Cambiar en produccion)
    $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
    return $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;
}

function verifyToken() {
    $headers = apache_request_headers();
    if(isset($headers['Authorization'])){
        $token = str_replace('Bearer ', '', $headers['Authorization']);
        $tokenParts = explode('.', $token);
        if(count($tokenParts) === 3) {
            $signature = hash_hmac('sha256', $tokenParts[0] . "." . $tokenParts[1], 'SUPER_SECRET_NICASPOT_KEY', true);
            $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
            if($base64UrlSignature === $tokenParts[2]) {
                $payload = json_decode(base64_decode($tokenParts[1]), true);
                if($payload['exp'] > time()) {
                    return $payload; // Retorna array asociativo con 'user_id' y 'role'
                }
            }
        }
    }
    return false;
}

function setResponse($code, $success, $data = [], $message = "") {
    http_response_code($code);
    header('Content-Type: application/json');
    echo json_encode(["success" => $success, "message" => $message, "data" => $data]);
    exit();
}
?>
