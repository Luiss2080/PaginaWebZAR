<?php
/**
 * Carga en la base el catálogo que muestra la tienda (database/catalogo_tienda.json) y oculta el de la plantilla heredada,
 * sin borrarlo. Idempotente: lo que ya se editó desde el panel no se toca.
 * Uso:  php scripts/migracion_tienda.php
 */

$config = require __DIR__ . '/../config/database.php';
$dsn = sprintf('mysql:host=%s;dbname=%s;charset=%s', $config['host'], $config['database'], $config['charset']);
$pdo = new PDO($dsn, $config['username'], $config['password'], $config['options']);
$datos = json_decode(file_get_contents(__DIR__ . '/../database/catalogo_tienda.json'), true, 512, JSON_THROW_ON_ERROR);
$hacer = function (string $sql, array $valores = []) use ($pdo) {
    $consulta = $pdo->prepare($sql);
    $consulta->execute($valores);
    return $consulta;
};

if (!$pdo->query("SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'products' AND column_name = 'composition'")->fetchColumn()) {
    $pdo->exec('ALTER TABLE products ADD COLUMN composition VARCHAR(255) NULL');
}
if ($pdo->query("SELECT value FROM settings WHERE name = 'catalogo_cargado'")->fetchColumn()) exit('El catálogo ya estaba cargado' . PHP_EOL);

$pdo->beginTransaction();
$pdo->exec('UPDATE products SET is_active = 0');
$pdo->exec('UPDATE categories SET is_active = 0');
$ids = ['categories' => [], 'brands' => []];
foreach ($datos['categorias'] as $c) {
    $hacer('INSERT INTO categories (name, slug, description, image, is_active) VALUES (?, ?, ?, ?, 1) ON DUPLICATE KEY UPDATE is_active = 1, image = VALUES(image), description = VALUES(description)', [$c['nombre'], $c['slug'], $c['descripcion'], $c['imagen']]);
    $ids['categories'][$c['slug']] = $hacer('SELECT id FROM categories WHERE slug = ?', [$c['slug']])->fetchColumn();
}
foreach ($datos['marcas'] as $m) {
    $hacer('INSERT INTO brands (name, slug) VALUES (?, ?) ON DUPLICATE KEY UPDATE slug = slug', [$m['nombre'], $m['slug']]);
    $ids['brands'][$m['slug']] = $hacer('SELECT id FROM brands WHERE slug = ?', [$m['slug']])->fetchColumn();
}
mt_srand(7);
foreach ($datos['productos'] as $i => $p) {
    $hacer('INSERT INTO products (name, slug, description, composition, price, sale_price, sku, category_id, brand_id, image, is_featured, is_new, is_active, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, NOW() - INTERVAL ? MINUTE)', [$p['nombre'], $p['slug'], $p['descripcion'], $p['composicion'], $p['precioAnterior'] ?? $p['precio'],
        $p['precioAnterior'] ? $p['precio'] : null, sprintf('ZAR-%03d', $p['id']), $ids['categories'][$p['categoria']], $ids['brands'][$p['marca']], $p['imagenes'][0], (int)$p['destacado'], (int)$p['novedad'], $i]);
    $id = (int)$pdo->lastInsertId();
    foreach ($p['imagenes'] as $orden => $foto) $hacer('INSERT INTO product_images (product_id, image_url, sort_order) VALUES (?, ?, ?)', [$id, $foto, $orden]);
    foreach ($p['colores'] as $color) {
        foreach ($p['tallas'] as $talla) {
            $azar = mt_rand(0, 99);
            $hacer('INSERT INTO product_variants (product_id, size, color_name, color_hex, stock) VALUES (?, ?, ?, ?, ?)', [$id, $talla, $color['nombre'], $color['hex'], $azar < 6 ? 0 : ($azar < 16 ? mt_rand(1, 4) : mt_rand(6, 22))]);
        }
    }
}
$pdo->exec('UPDATE products p SET stock_quantity = (SELECT COALESCE(SUM(v.stock), 0) FROM product_variants v WHERE v.product_id = p.id)');
$hacer("INSERT INTO settings (name, value) VALUES ('catalogo_cargado', ?)", [date('Y-m-d')]);
$pdo->commit();
echo count($datos['productos']) . ' prendas cargadas; las de la plantilla quedaron ocultas' . PHP_EOL;
