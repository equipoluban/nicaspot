<?php
// backend/api/controllers/upload.php
global $pdo, $method;

$user = verifyToken();
if (!$user) {
    setResponse(401, false, null, "Acceso no autorizado.");
}

if ($method === 'POST') {
    if (!isset($_FILES['file'])) {
        setResponse(400, false, null, "No se ha enviado ningún archivo.");
    }
    
    $file = $_FILES['file'];
    $allowed_extensions = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
    $file_ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    
    if (!in_array($file_ext, $allowed_extensions)) {
        setResponse(400, false, null, "Extensión de archivo no permitida.");
    }
    
    // Validar tipo MIME real
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime = finfo_file($finfo, $file['tmp_name']);
    finfo_close($finfo);
    
    if (strpos($mime, 'image/') !== 0) {
        setResponse(400, false, null, "Archivo no es una imagen real.");
    }
    
    $new_name = uniqid('img_', true) . '.' . $file_ext;
    // La raíz desde el router index.php (en api/) apuntando a uploads/
    $upload_dir = __DIR__ . '/../../uploads/';
    
    // Asegurarse de que el directorio exista
    if (!is_dir($upload_dir)) {
        mkdir($upload_dir, 0755, true);
    }
    
    $destination = $upload_dir . $new_name;
    
    if (move_uploaded_file($file['tmp_name'], $destination)) {
        // En un entorno de producción o local, la URL será relativa a la base url
        // Asumiendo que /backend/uploads es accesible públicamente
        // Ojo con el scheme y host
        $scheme = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? "https" : "http";
        $host = $_SERVER['HTTP_HOST']; // ej. localhost:3308 o localhost:80
        $file_url = "$scheme://$host/nicaspotapi/uploads/$new_name";
        
        setResponse(200, true, ["url" => $file_url], "Archivo subido correctamente.");
    } else {
        setResponse(500, false, null, "Error al mover el archivo subido.");
    }
}
setResponse(400, false, null, "Petición inválida.");
?>
