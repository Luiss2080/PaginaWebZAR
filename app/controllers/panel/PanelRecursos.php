<?php
/**
 * Definición de cada módulo del panel: de dónde se lee, qué se busca y qué se puede escribir.
 * `campos`: clave del panel => [columna, tipo, obligatorio, límite u opciones].
 */
final class PanelRecursos {

    private const VIGENCIA = "CASE WHEN t.is_active = 0 THEN 'pausado' WHEN t.ends_at IS NOT NULL AND t.ends_at < CURDATE() THEN 'vencido'
        WHEN t.starts_at IS NOT NULL AND t.starts_at > CURDATE() THEN 'programado' ELSE 'activo' END";
    private const FOTO = '(SELECT image_url FROM product_images f WHERE f.product_id = %s ORDER BY f.sort_order, f.id LIMIT 1)';
    private const PERSONA = "TRIM(CONCAT(u.first_name, ' ', u.last_name))";

    public static function de(string $clave): ?array {
        return self::todos()[$clave] ?? null;
    }

    private static function todos(): array {
        $persona = self::PERSONA;
        return [
            'pedidos' => [
                'tabla' => 'orders', 'nombre' => 'pedido', 'desde' => 'orders t LEFT JOIN users u ON u.id = t.user_id',
                'select' => "t.id, t.order_number AS numero, COALESCE(NULLIF($persona, ''), t.counter_name, 'Venta en mostrador') AS cliente, u.email AS correo, t.total_amount AS total, t.channel AS canal,
                    t.payment_status AS pago, t.payment_method AS metodo, t.created_at AS fecha,
                    (SELECT COALESCE(SUM(i.quantity), 0) FROM order_items i WHERE i.order_id = t.id) AS prendas",
                'estado' => 't.status', 'buscar' => ['t.order_number', 'u.first_name', 'u.last_name', 'u.email', 't.shipping_address', 't.counter_name'],
                'filtros' => ['pago' => 't.payment_status', 'metodo' => 't.payment_method', 'canal' => 't.channel'], 'fecha' => 't.created_at',
                'orden' => ['fecha' => 't.created_at', 'total' => 't.total_amount', 'numero' => 't.order_number', 'cliente' => 'cliente'],
            ],
            'devoluciones' => [
                'tabla' => 'order_returns', 'nombre' => 'devolución',
                'desde' => 'order_returns t JOIN orders o ON o.id = t.order_id LEFT JOIN users u ON u.id = t.user_id',
                'select' => "t.id, t.order_id AS pedido_id, o.order_number AS numero, $persona AS cliente, u.email AS correo, t.reason AS motivo,
                    t.detail AS detalle, t.resolution AS resolucion, o.total_amount AS total, t.created_at AS fecha",
                'estado' => 't.status', 'buscar' => ['o.order_number', 'u.first_name', 'u.last_name', 't.reason'],
                'filtros' => [], 'fecha' => 't.created_at', 'orden' => ['fecha' => 't.created_at', 'total' => 'o.total_amount'],
            ],
            'zonas' => [
                'tabla' => 'shipping_zones', 'nombre' => 'zona', 'desde' => 'shipping_zones t',
                'select' => 't.id, t.name AS nombre, t.country AS pais, t.cost AS costo, t.free_from AS gratis_desde, t.eta AS plazo, t.is_active AS activa',
                'estado' => "IF(t.is_active, 'activa', 'pausada')", 'buscar' => ['t.name', 't.country'], 'filtros' => [],
                'orden' => ['nombre' => 't.name', 'costo' => 't.cost'], 'borrar' => 'fila',
                'campos' => ['nombre' => ['name', 'texto', true, 120], 'pais' => ['country', 'texto', true, 100], 'costo' => ['cost', 'decimal', true],
                    'gratis_desde' => ['free_from', 'decimal', false], 'plazo' => ['eta', 'texto', false, 80], 'activa' => ['is_active', 'si', false]],
            ],
            'prendas' => [
                'tabla' => 'products', 'nombre' => 'prenda',
                'desde' => 'products t LEFT JOIN categories c ON c.id = t.category_id LEFT JOIN brands b ON b.id = t.brand_id',
                'select' => 't.id, t.name AS nombre, t.sku, t.description AS descripcion, t.composition AS composicion, t.price AS precio, t.sale_price AS precio_oferta,
                    t.category_id AS categoria_id, c.name AS categoria, t.brand_id AS marca_id, b.name AS marca, t.is_featured AS destacada,
                    t.is_new AS novedad, t.is_active AS visible, t.created_at AS fecha, ' . sprintf(self::FOTO, 't.id') . ' AS imagen,
                    (SELECT COALESCE(SUM(v.stock), 0) FROM product_variants v WHERE v.product_id = t.id) AS stock',
                'estado' => "CASE WHEN t.is_active = 0 THEN 'oculta' WHEN (SELECT COALESCE(SUM(v.stock), 0) FROM product_variants v WHERE v.product_id = t.id) = 0
                    THEN 'agotada' WHEN t.sale_price IS NOT NULL AND t.sale_price < t.price THEN 'oferta' ELSE 'venta' END",
                'buscar' => ['t.name', 't.sku', 'c.name', 'b.name'], 'filtros' => ['categoria' => 't.category_id', 'marca' => 't.brand_id'],
                'fecha' => 't.created_at', 'orden' => ['fecha' => 't.id', 'nombre' => 't.name', 'precio' => 't.price', 'stock' => 'stock'],
                'borrar' => 'ocultar', 'slug' => true,
                'campos' => ['nombre' => ['name', 'texto', true, 255], 'sku' => ['sku', 'texto', false, 50], 'descripcion' => ['description', 'largo', false], 'composicion' => ['composition', 'texto', false, 255],
                    'precio' => ['price', 'decimal', true], 'precio_oferta' => ['sale_price', 'decimal', false],
                    'categoria_id' => ['category_id', 'ref', true, 'categories'], 'marca_id' => ['brand_id', 'ref', false, 'brands'],
                    'destacada' => ['is_featured', 'si', false], 'novedad' => ['is_new', 'si', false], 'visible' => ['is_active', 'si', false]],
            ],
            'inventario' => [
                'tabla' => 'product_variants', 'nombre' => 'variante', 'desde' => 'product_variants t JOIN products p ON p.id = t.product_id',
                'select' => 't.id, t.product_id AS prenda_id, p.name AS prenda, t.size AS talla, t.color_name AS color, t.color_hex AS tono, t.stock, '
                    . sprintf(self::FOTO, 'p.id') . ' AS imagen',
                'estado' => "CASE WHEN t.stock = 0 THEN 'agotada' WHEN t.stock <= (SELECT CAST(value AS UNSIGNED) FROM settings WHERE name = 'stock_minimo')
                    THEN 'baja' ELSE 'suficiente' END",
                'buscar' => ['p.name', 't.size', 't.color_name'], 'filtros' => ['prenda' => 't.product_id'],
                'orden' => ['stock' => 't.stock', 'prenda' => 'p.name', 'talla' => 't.size'], 'borrar' => 'fila',
                'campos' => ['prenda_id' => ['product_id', 'ref', true, 'products'], 'talla' => ['size', 'texto', true, 20],
                    'color' => ['color_name', 'texto', true, 50], 'tono' => ['color_hex', 'color', true]],
            ],
            'categorias' => [
                'tabla' => 'categories', 'nombre' => 'categoría', 'desde' => 'categories t',
                'select' => 't.id, t.name AS nombre, t.slug, t.description AS descripcion, t.is_active AS activa,
                    (SELECT COUNT(*) FROM products p WHERE p.category_id = t.id) AS prendas',
                'estado' => "IF(t.is_active, 'activa', 'oculta')", 'buscar' => ['t.name', 't.description'], 'filtros' => [],
                'orden' => ['nombre' => 't.name', 'prendas' => 'prendas'], 'borrar' => 'fila', 'slug' => true,
                'campos' => ['nombre' => ['name', 'texto', true, 100], 'descripcion' => ['description', 'largo', false], 'activa' => ['is_active', 'si', false]],
            ],
            'marcas' => [
                'tabla' => 'brands', 'nombre' => 'marca', 'desde' => 'brands t',
                'select' => 't.id, t.name AS nombre, t.slug, (SELECT COUNT(*) FROM products p WHERE p.brand_id = t.id) AS prendas',
                'estado' => "IF((SELECT COUNT(*) FROM products p WHERE p.brand_id = t.id) > 0, 'en_uso', 'sin_prendas')",
                'buscar' => ['t.name'], 'filtros' => [], 'orden' => ['nombre' => 't.name', 'prendas' => 'prendas'], 'borrar' => 'fila', 'slug' => true,
                'campos' => ['nombre' => ['name', 'texto', true, 100]],
            ],
            'clientes' => [
                'tabla' => 'users', 'nombre' => 'cliente', 'desde' => 'users t LEFT JOIN customer_notes n ON n.user_id = t.id', 'siempre' => "t.role = 'customer'",
                'select' => "t.id, TRIM(CONCAT(t.first_name, ' ', t.last_name)) AS nombre, t.first_name AS nombres, t.last_name AS apellidos, t.email AS correo,
                    t.phone AS telefono, t.is_active AS activo, t.created_at AS fecha, n.note AS nota_interna, n.tag AS etiqueta, (SELECT COUNT(*) FROM orders o WHERE o.user_id = t.id) AS pedidos,
                    (SELECT COALESCE(SUM(o.total_amount), 0) FROM orders o WHERE o.user_id = t.id AND o.status <> 'cancelled') AS gastado",
                'estado' => "CASE WHEN t.is_active = 0 THEN 'bloqueado' WHEN (SELECT COUNT(*) FROM orders o WHERE o.user_id = t.id) > 1 THEN 'frecuente'
                    WHEN (SELECT COUNT(*) FROM orders o WHERE o.user_id = t.id) = 1 THEN 'comprador' ELSE 'sin_compras' END",
                'buscar' => ['t.first_name', 't.last_name', 't.email', 't.phone'], 'filtros' => ['etiqueta' => 'n.tag'], 'fecha' => 't.created_at',
                'orden' => ['fecha' => 't.created_at', 'nombre' => 't.first_name', 'pedidos' => 'pedidos', 'gastado' => 'gastado'],
                'campos' => ['nombres' => ['first_name', 'texto', true, 100], 'apellidos' => ['last_name', 'texto', false, 100],
                    'telefono' => ['phone', 'texto', false, 20], 'activo' => ['is_active', 'si', false]], 'sin_alta' => true,
            ],
            'resenas' => [
                'tabla' => 'reviews', 'nombre' => 'reseña', 'desde' => 'reviews t JOIN products p ON p.id = t.product_id',
                'select' => 't.id, t.product_id AS prenda_id, p.name AS prenda, t.author AS autor, t.rating AS nota, t.title AS titulo, t.body AS texto,
                    t.reply AS respuesta, t.created_at AS fecha, ' . sprintf(self::FOTO, 'p.id') . ' AS imagen',
                'estado' => 't.status', 'buscar' => ['p.name', 't.author', 't.title', 't.body'], 'filtros' => ['nota' => 't.rating'],
                'fecha' => 't.created_at', 'orden' => ['fecha' => 't.created_at', 'nota' => 't.rating'], 'borrar' => 'fila',
            ],
            'mensajes' => [
                'tabla' => 'contact_messages', 'nombre' => 'mensaje', 'desde' => 'contact_messages t',
                'select' => 't.id, t.name AS nombre, t.email AS correo, t.subject AS asunto, t.body AS texto, t.internal_note AS nota_interna, t.created_at AS fecha',
                'estado' => 't.status', 'buscar' => ['t.name', 't.email', 't.subject', 't.body'], 'filtros' => [], 'fecha' => 't.created_at',
                'orden' => ['fecha' => 't.created_at', 'nombre' => 't.name'], 'borrar' => 'fila',
            ],
            'suscriptores' => [
                'tabla' => 'subscribers', 'nombre' => 'suscriptor', 'desde' => 'subscribers t',
                'select' => 't.id, t.email AS correo, t.is_active AS activo, t.created_at AS fecha', 'estado' => "IF(t.is_active, 'activo', 'retirado')",
                'buscar' => ['t.email'], 'filtros' => [], 'fecha' => 't.created_at', 'orden' => ['fecha' => 't.created_at', 'correo' => 't.email'],
                'borrar' => 'fila', 'campos' => ['correo' => ['email', 'correo', true], 'activo' => ['is_active', 'si', false]],
            ],
            'cupones' => [
                'tabla' => 'coupons', 'nombre' => 'cupón', 'desde' => 'coupons t',
                'select' => 't.id, t.code AS codigo, t.description AS descripcion, t.type AS tipo, t.value AS valor, t.min_amount AS minimo, t.max_uses AS usos_maximos,
                    t.used_count AS usos, t.starts_at AS inicia, t.ends_at AS termina, t.is_active AS activo',
                'estado' => self::VIGENCIA, 'buscar' => ['t.code', 't.description'], 'filtros' => ['tipo' => 't.type'],
                'orden' => ['codigo' => 't.code', 'usos' => 't.used_count', 'termina' => 't.ends_at'], 'borrar' => 'fila',
                'campos' => ['codigo' => ['code', 'codigo', true, 40], 'descripcion' => ['description', 'texto', false, 255],
                    'tipo' => ['type', 'lista', true, ['percent', 'amount', 'shipping']], 'valor' => ['value', 'decimal', false],
                    'minimo' => ['min_amount', 'decimal', false], 'usos_maximos' => ['max_uses', 'entero', false],
                    'inicia' => ['starts_at', 'fecha', false], 'termina' => ['ends_at', 'fecha', false], 'activo' => ['is_active', 'si', false]],
            ],
            'anuncios' => [
                'tabla' => 'announcements', 'nombre' => 'anuncio', 'desde' => 'announcements t',
                'select' => 't.id, t.text AS texto, t.link AS enlace, t.starts_at AS inicia, t.ends_at AS termina, t.is_active AS activo',
                'estado' => self::VIGENCIA, 'buscar' => ['t.text'], 'filtros' => [], 'orden' => ['inicia' => 't.starts_at', 'termina' => 't.ends_at'],
                'borrar' => 'fila',
                'campos' => ['texto' => ['text', 'texto', true, 160], 'enlace' => ['link', 'ruta', false, 255], 'inicia' => ['starts_at', 'fecha', false],
                    'termina' => ['ends_at', 'fecha', false], 'activo' => ['is_active', 'si', false]],
            ],
            'equipo' => [
                'tabla' => 'users', 'nombre' => 'cuenta', 'desde' => 'users t', 'siempre' => "t.role <> 'customer'",
                'select' => "t.id, TRIM(CONCAT(t.first_name, ' ', t.last_name)) AS nombre, t.first_name AS nombres, t.last_name AS apellidos, t.email AS correo,
                    t.role AS rol, t.is_active AS activo, t.last_login_at AS ultimo_ingreso, t.created_at AS fecha",
                'estado' => "IF(t.is_active, 'activo', 'inactivo')", 'buscar' => ['t.first_name', 't.last_name', 't.email'], 'filtros' => ['rol' => 't.role'],
                'orden' => ['nombre' => 't.first_name', 'ultimo_ingreso' => 't.last_login_at', 'fecha' => 't.created_at'],
                'campos' => ['nombres' => ['first_name', 'texto', true, 100], 'apellidos' => ['last_name', 'texto', false, 100],
                    'correo' => ['email', 'correo', true], 'rol' => ['role', 'lista', true, ['manager', 'admin']], 'activo' => ['is_active', 'si', false]],
            ],
            'auditoria' => [
                'tabla' => 'audit_log', 'nombre' => 'registro', 'desde' => 'audit_log t',
                'select' => 't.id, t.user_name AS persona, t.action AS accion, t.entity AS entidad, t.entity_id AS entidad_id, t.detail AS detalle, t.created_at AS fecha',
                'estado' => "CASE WHEN t.action IN ('crear') THEN 'altas' WHEN t.action IN ('eliminar', 'ocultar') THEN 'bajas'
                    WHEN t.action LIKE 'ingreso%' THEN 'ingresos' ELSE 'cambios' END",
                'buscar' => ['t.user_name', 't.detail', 't.action'], 'filtros' => ['entidad' => 't.entity'], 'fecha' => 't.created_at',
                'orden' => ['fecha' => 't.id', 'persona' => 't.user_name'],
            ],
        ];
    }
}
