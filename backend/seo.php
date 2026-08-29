<?php
// backend/seo.php
require_once 'config/db.php';

$request_uri = $_SERVER['REQUEST_URI'];
$base_domain = "https://" . $_SERVER['HTTP_HOST']; // Cambiar en produccion si es necesario
$spa_base_url = $base_domain . "/#/";

// Detectar si la ruta es /catalogs/{id}
$catalogId = null;
if (preg_match('/\/catalogs\/(\d+)/', $request_uri, $matches)) {
    $catalogId = $matches[1];
}

function escapeHtml($str) {
    return htmlspecialchars($str ?? "", ENT_QUOTES, 'UTF-8');
}

if ($catalogId) {
    global $pdo;
    $stmt = $pdo->prepare("SELECT * FROM catalogs WHERE id = ?");
    $stmt->execute([$catalogId]);
    $catalog = $stmt->fetch();
    
    if ($catalog && $catalog['is_public']) {
        $meta = [
            'title' => $catalog['title'],
            'description' => $catalog['description'] ?: 'Descubre este catálogo increíble',
            'image' => $catalog['cover_image_url'] ?: $base_domain . '/default-og-image.jpg',
            'url' => $base_domain . $request_uri,
            'logo' => $catalog['logo_url'] ?: $base_domain . '/logo.png'
        ];
        
        $redirect_url = $spa_base_url . "catalogs/" . $catalogId;
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= escapeHtml($meta['title']) ?></title>
    <meta name="description" content="<?= escapeHtml($meta['description']) ?>">
    <meta property="og:title" content="<?= escapeHtml($meta['title']) ?>">
    <meta property="og:description" content="<?= escapeHtml($meta['description']) ?>">
    <meta property="og:image" content="<?= $meta['image'] ?>">
    <meta property="og:url" content="<?= $meta['url'] ?>">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Catalogos Nica Spot">
    <meta property="og:locale" content="es_ES">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="<?= escapeHtml($meta['title']) ?>">
    <meta name="twitter:description" content="<?= escapeHtml($meta['description']) ?>">
    <meta name="twitter:image" content="<?= $meta['image'] ?>">
    <link rel="icon" href="<?= $meta['logo'] ?>">
    <link rel="apple-touch-icon" href="<?= $meta['logo'] ?>">
    <script>
        window.location.href = "<?= $redirect_url ?>";
    </script>
</head>
<body>
    <noscript>
        <div style="text-align: center; padding: 50px; font-family: Arial, sans-serif;">
            <h1><?= escapeHtml($meta['title']) ?></h1>
            <p><?= escapeHtml($meta['description']) ?></p>
            <p><a href="<?= $redirect_url ?>">Ver catálogo completo</a></p>
        </div>
    </noscript>
</body>
</html>
<?php
        exit();
    }
}

// Fallback al SPA
?>
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Catalogos Nica Spot</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="refresh" content="0;url=<?= $spa_base_url ?>">
</head>
<body>
    <script>
        window.location.href = "<?= $spa_base_url ?>";
    </script>
</body>
</html>
