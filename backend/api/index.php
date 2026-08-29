<?php
// backend/api/index.php
require_once '../config/db.php';

$request_uri = $_SERVER['REQUEST_URI'];
$method = $_SERVER['REQUEST_METHOD'];

// Parse URL, extract endpoint
// Example: /backend/api/index.php/auth/login or simply passed through .htaccess like /backend/api/auth/login
$path = parse_url($request_uri, PHP_URL_PATH);
$script_name = $_SERVER['SCRIPT_NAME'];
$base_path = str_replace('\\', '/', dirname($script_name));

$endpoint = str_replace($base_path, '', $path);
$endpoint = ltrim($endpoint, '/');

if (strpos($endpoint, 'index.php') === 0) {
    $endpoint = substr($endpoint, strlen('index.php'));
}

$endpoint = trim($endpoint, '/');
$parts = explode('/', $endpoint);

$resource = $parts[0] ?? '';
$action = $parts[1] ?? '';


switch ($resource) {
    case 'auth':
        require_once 'controllers/auth.php';
        break;
    case 'catalogs':
        require_once 'controllers/catalogs.php';
        break;
    case 'products':
        require_once 'controllers/products.php';
        break;
    case 'users':
        require_once 'controllers/users.php';
        break;
    case 'palettes':
        require_once 'controllers/palettes.php';
        break;
    case 'upload':
        require_once 'controllers/upload.php';
        break;
    case 'public':
        require_once 'controllers/public.php'; 
        break;
    case 'notifications':
        require_once 'controllers/notifications.php';
        break;
    default:
        setResponse(404, false, null, "Endpoint no encontrado: " . $resource);
}
?>