<?php
/** Consultas de lectura: inicio, contadores, fichas relacionadas e informes. */
trait PanelInformes {

    private function contadores(): array {
        $n = fn($sql) => (int)$this->valor($sql);
        return [
            'pedidos' => $n("SELECT COUNT(*) FROM orders WHERE status = 'pending'"),
            'devoluciones' => $n("SELECT COUNT(*) FROM order_returns WHERE status = 'requested'"),
            'resenas' => $n("SELECT COUNT(*) FROM reviews WHERE status = 'pending'"),
            'mensajes' => $n("SELECT COUNT(*) FROM contact_messages WHERE status = 'new'"),
            'inventario' => $n("SELECT COUNT(*) FROM product_variants WHERE stock <= (SELECT CAST(value AS UNSIGNED) FROM settings WHERE name = 'stock_minimo')"),
            'gastos' => $n('SELECT COUNT(*) FROM expenses WHERE is_paid = 0 AND due_on < CURDATE()'),
            'tareas' => $n("SELECT COUNT(*) FROM tasks WHERE status = 'pendiente'"),
            'apartados' => $n("SELECT COUNT(*) FROM layaways WHERE status = 'activo' AND due_on < CURDATE()"),
            'compras' => $n("SELECT COUNT(*) FROM purchases WHERE status = 'pedida'"),
            'documentos' => $n('SELECT COUNT(*) FROM documents WHERE due_on <= CURDATE() + INTERVAL 30 DAY'),
            'incidencias' => $n("SELECT COUNT(*) FROM incidents WHERE status = 'abierta'"),
        ];
    }

    private function opciones(): array {
        $lista = fn($tabla) => $this->filas("SELECT id AS valor_id, name AS texto FROM $tabla " . ($tabla === 'brands' ? '' : 'WHERE is_active = 1 ') . 'ORDER BY name');
        return ['proveedores' => $this->filas('SELECT name AS valor_id, name AS texto FROM vendors WHERE is_active = 1 ORDER BY name'),
            'variantes' => $this->filas("SELECT id AS valor_id, product_id AS prenda_id, CONCAT(size, ', ', color_name) AS texto FROM product_variants ORDER BY id"),
            'categorias' => $lista('categories'), 'marcas' => $lista('brands'), 'prendas' => $lista('products'),
            'equipo' => $this->filas("SELECT id AS valor_id, TRIM(CONCAT(first_name, ' ', last_name)) AS texto FROM users WHERE role <> 'customer' AND is_active = 1 ORDER BY first_name")];
    }

    private function relacionados(string $recurso, int $id): array {
        return match ($recurso) {
            'pedidos' => [
                'lineas' => $this->filas('SELECT i.product_id AS prenda_id, p.name AS prenda, i.size AS talla, i.color_name AS color, i.quantity AS cantidad, i.price AS precio, i.total,
                    (SELECT image_url FROM product_images f WHERE f.product_id = i.product_id ORDER BY sort_order, id LIMIT 1) AS imagen
                    FROM order_items i LEFT JOIN products p ON p.id = i.product_id WHERE i.order_id = ?', [$id]),
                'extra' => $this->una('SELECT user_id AS cliente_id, shipping_address AS direccion, shipping_amount AS envio, discount_amount AS descuento, coupon_code AS cupon,
                    cancel_reason AS motivo, tracking_code AS seguimiento FROM orders WHERE id = ?', [$id]),
                'pasos' => self::PASOS_PEDIDO[$this->valor('SELECT status FROM orders WHERE id = ?', [$id])] ?? [],
            ],
            'devoluciones' => ['pasos' => self::PASOS_DEVOLUCION[$this->valor('SELECT status FROM order_returns WHERE id = ?', [$id])] ?? []],
            'prendas' => [
                'variantes' => $this->filas('SELECT id, size AS talla, color_name AS color, color_hex AS tono, stock FROM product_variants WHERE product_id = ? ORDER BY id', [$id]),
                'fotos' => array_column($this->filas('SELECT image_url FROM product_images WHERE product_id = ? ORDER BY sort_order, id', [$id]), 'image_url'),
                'ventas' => $this->una("SELECT COALESCE(SUM(i.quantity), 0) AS unidades, COALESCE(SUM(i.total), 0) AS importe FROM order_items i JOIN orders o ON o.id = i.order_id AND o.status <> 'cancelled' WHERE i.product_id = ?", [$id]),
                'nota' => $this->valor("SELECT ROUND(AVG(rating), 1) FROM reviews WHERE product_id = ? AND status = 'approved'", [$id]),
            ],
            'inventario' => ['movimientos' => $this->filas('SELECT type AS tipo, quantity AS cantidad, stock_after AS stock, reason AS motivo, user_name AS persona, created_at AS fecha FROM stock_movements WHERE variant_id = ? ORDER BY id DESC LIMIT 40', [$id])],
            'clientes' => [
                'pedidos' => $this->filas('SELECT id, order_number AS numero, status AS estado, total_amount AS total, created_at AS fecha FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 20', [$id]),
                'resenas' => $this->filas('SELECT r.id, p.name AS prenda, r.rating AS nota, r.status AS estado FROM reviews r JOIN products p ON p.id = r.product_id WHERE r.user_id = ? ORDER BY r.id DESC LIMIT 10', [$id]),
                'apartados' => $this->filas("SELECT id, CONCAT('A-', id) AS numero, total, due_on AS vence FROM layaways WHERE status = 'activo' AND REPLACE(phone, ' ', '') = (SELECT REPLACE(phone, ' ', '') FROM users WHERE id = ?) ORDER BY due_on", [$id]),
            ],
            'cupones' => ['pedidos' => $this->filas('SELECT id, order_number AS numero, status AS estado, total_amount AS total, created_at AS fecha FROM orders WHERE coupon_code = (SELECT code FROM coupons WHERE id = ?) ORDER BY id DESC LIMIT 20', [$id])],
            default => $this->relacionCaja($recurso, $id) ?? $this->relacionDinero($recurso, $id) ?? $this->relacionOrganizacion($recurso, $id) ?? [],
        };
    }

    private function resumen(): array {
        [$desde, $hasta] = $this->rango();
        $fin = date('Y-m-d', strtotime("$hasta +1 day"));
        $dias = (int)((strtotime($fin) - strtotime($desde)) / 86400);
        $antes = date('Y-m-d', strtotime("$desde -$dias days"));
        $cifras = fn($a, $b) => $this->una("SELECT COALESCE(SUM(total_amount), 0) AS total, COUNT(*) AS pedidos, COUNT(DISTINCT user_id) AS clientes,
            (SELECT COALESCE(SUM(i.quantity), 0) FROM order_items i JOIN orders o ON o.id = i.order_id WHERE o.status <> 'cancelled' AND o.created_at >= ? AND o.created_at < ?) AS unidades
            FROM orders WHERE status <> 'cancelled' AND created_at >= ? AND created_at < ?", [$a, $b, $a, $b]);
        $porDia = array_column($this->filas("SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS dia, SUM(total_amount) AS total, COUNT(*) AS pedidos FROM orders
            WHERE status <> 'cancelled' AND created_at >= ? AND created_at < ? GROUP BY 1", [$desde, $fin]), null, 'dia');
        $serie = [];
        for ($d = $desde; $d < $fin && count($serie) < 400; $d = date('Y-m-d', strtotime("$d +1 day"))) {
            $serie[] = ['dia' => $d, 'ventas' => $porDia[$d]['total'] ?? 0, 'pedidos' => (int)($porDia[$d]['pedidos'] ?? 0)];
        }
        return [
            'desde' => $desde, 'hasta' => $hasta, 'actual' => $cifras($desde, $fin), 'anterior' => $cifras($antes, $desde), 'serie' => $serie,
            'categorias' => $this->ventasPor('c.name', $desde, $fin, 5), 'prendas' => $this->ventasPor('p.name', $desde, $fin, 5),
            'estados' => $this->filas('SELECT status AS estado, COUNT(*) AS cantidad FROM orders WHERE created_at >= ? AND created_at < ? GROUP BY status', [$desde, $fin]),
            'por_cobrar' => $this->una("SELECT COALESCE(SUM(total_amount), 0) AS total, COUNT(*) AS pedidos FROM orders WHERE payment_status = 'pending' AND status <> 'cancelled'"),
            'pendientes' => $this->contadores(), 'dia' => $this->delDia(),
            'recientes' => !$this->puedeVer('pedidos') ? [] : $this->filas("SELECT t.id, t.order_number AS numero, COALESCE(NULLIF(TRIM(CONCAT(u.first_name, ' ', u.last_name)), ''), t.counter_name, 'Venta en mostrador') AS cliente, t.total_amount AS total, t.status AS estado, t.created_at AS fecha
                FROM orders t LEFT JOIN users u ON u.id = t.user_id ORDER BY t.created_at DESC LIMIT 6"),
            'actividad' => $this->filas("SELECT user_name AS persona, action AS accion, entity AS entidad, entity_id AS entidad_id, detail AS detalle, created_at AS fecha
                FROM audit_log WHERE action NOT LIKE 'ingreso%' ORDER BY id DESC LIMIT 7"),
        ];
    }

    private function ventasPor(string $campo, string $desde, string $fin, int $limite): array {
        return $this->filas("SELECT COALESCE($campo, 'Sin dato') AS nombre, SUM(i.quantity) AS unidades, SUM(i.total) AS importe
            FROM order_items i JOIN orders o ON o.id = i.order_id AND o.status <> 'cancelled' AND o.created_at >= ? AND o.created_at < ?
            LEFT JOIN products p ON p.id = i.product_id LEFT JOIN categories c ON c.id = p.category_id LEFT JOIN brands b ON b.id = p.brand_id
            GROUP BY 1 ORDER BY importe DESC LIMIT $limite", [$desde, $fin]);
    }

    private function informe(string $clave): array {
        [$desde, $hasta] = $this->rango();
        $fin = date('Y-m-d', strtotime("$hasta +1 day"));
        $rango = [$desde, $fin];
        $pedidos = "FROM orders WHERE status <> 'cancelled' AND created_at >= ? AND created_at < ?";
        if ($clave === 'gastos' && !$this->puedeVer('gastos') || $clave === 'compras' && !$this->puedeVer('compras')) $this->error('Tu rol no tiene acceso a esta sección', 403);
        $filas = match ($clave) {
            'horas' => $this->filas("SELECT HOUR(created_at) AS nombre, COUNT(*) AS unidades, SUM(total_amount) AS importe $pedidos GROUP BY 1 ORDER BY 1", $rango),
            'semana' => $this->filas("SELECT WEEKDAY(created_at) AS nombre, COUNT(*) AS unidades, SUM(total_amount) AS importe $pedidos GROUP BY 1 ORDER BY 1", $rango),
            'gastos' => $this->filas('SELECT category AS nombre, COUNT(*) AS unidades, SUM(amount) AS importe FROM expenses WHERE is_paid = 1 AND due_on >= ? AND due_on < ? GROUP BY 1 ORDER BY 3 DESC', $rango),
            'compras' => $this->filas("SELECT p.vendor AS nombre, SUM(i.quantity) AS unidades, SUM(i.quantity * i.cost) AS importe FROM purchases p JOIN purchase_items i ON i.purchase_id = p.id
                WHERE p.status = 'recibida' AND p.received_on >= ? AND p.received_on < ? GROUP BY 1 ORDER BY 3 DESC", $rango),
            'ventas' => $this->filas("SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS nombre, COUNT(*) AS unidades, SUM(total_amount) AS importe $pedidos GROUP BY 1 ORDER BY 1", $rango),
            'prendas' => $this->ventasPor('p.name', $desde, $fin, 100),
            'categorias' => $this->ventasPor('c.name', $desde, $fin, 100),
            'marcas' => $this->ventasPor('b.name', $desde, $fin, 100),
            'tallas' => $this->ventasPor("CONCAT(i.size, ' · ', i.color_name)", $desde, $fin, 100),
            'clientes' => $this->filas("SELECT TRIM(CONCAT(u.first_name, ' ', u.last_name)) AS nombre, COUNT(*) AS unidades, SUM(o.total_amount) AS importe FROM orders o JOIN users u ON u.id = o.user_id
                WHERE o.status <> 'cancelled' AND o.created_at >= ? AND o.created_at < ? GROUP BY u.id, 1 ORDER BY importe DESC LIMIT 100", $rango),
            'pagos' => $this->filas("SELECT payment_method AS nombre, COUNT(*) AS unidades, SUM(total_amount) AS importe $pedidos GROUP BY 1 ORDER BY importe DESC", $rango),
            'cupones' => $this->filas("SELECT coupon_code AS nombre, COUNT(*) AS unidades, SUM(discount_amount) AS importe $pedidos AND coupon_code IS NOT NULL GROUP BY 1 ORDER BY unidades DESC", $rango),
            'inventario' => $this->filas('SELECT p.name AS nombre, SUM(v.stock) AS unidades, SUM(v.stock * p.price) AS importe FROM products p JOIN product_variants v ON v.product_id = p.id WHERE p.is_active = 1 GROUP BY p.id, p.name ORDER BY unidades'),
            default => $this->error('Informe no encontrado', 404),
        };
        return compact('clave', 'desde', 'hasta', 'filas');
    }
}
