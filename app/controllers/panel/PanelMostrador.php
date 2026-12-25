<?php
/** Venta en mostrador: se entrega y se cobra en el acto, así que el pedido nace entregado y pagado. */
trait PanelMostrador {

    private function mostrador(): array {
        $prendas = $this->filas("SELECT p.id, p.name AS nombre, COALESCE(c.name, 'Otras') AS categoria, COALESCE(NULLIF(p.sale_price, 0), p.price) AS precio,
            (SELECT image_url FROM product_images f WHERE f.product_id = p.id ORDER BY f.sort_order, f.id LIMIT 1) AS imagen
            FROM products p LEFT JOIN categories c ON c.id = p.category_id WHERE p.is_active = 1 ORDER BY p.name");
        $variantes = [];
        foreach ($this->filas('SELECT id, product_id, size AS talla, color_name AS color, stock FROM product_variants ORDER BY id') as $v) $variantes[$v['product_id']][] = $v;
        return ['caja' => $this->cajaAbierta(), 'prendas' => array_map(fn($p) => $p + ['variantes' => $variantes[$p['id']] ?? []], $prendas)];
    }

    /** El importe sale siempre del catálogo; el panel lo pide con `cotizar` para mostrarlo antes de cobrar. */
    private function calcularMostrador(): array {
        $lineas = [];
        foreach (array_slice(is_array($this->cuerpo['items'] ?? null) ? $this->cuerpo['items'] : [], 0, 40) as $item) {
            $cantidad = filter_var($item['cantidad'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 99]]);
            $v = $cantidad ? $this->una('SELECT v.id AS variante_id, v.product_id AS prenda_id, p.name AS nombre, v.size AS talla, v.color_name AS color, COALESCE(NULLIF(p.sale_price, 0), p.price) AS precio
                FROM product_variants v JOIN products p ON p.id = v.product_id AND p.is_active = 1 WHERE v.id = ?', [(int)($item['variante_id'] ?? 0)]) : null;
            if (!$v || isset($lineas[$v['variante_id']])) $this->error('Revisa las prendas elegidas', 422);
            $lineas[$v['variante_id']] = $v + ['cantidad' => $cantidad, 'subtotal' => round($v['precio'] * $cantidad, 2)];
        }
        if (!$lineas) $this->error('Elige al menos una prenda', 422);
        // Siempre en el mismo orden: dos ventas a la vez esperan su turno y no se bloquean entre sí.
        ksort($lineas);
        return ['lineas' => array_values($lineas), 'total' => round(array_sum(array_column($lineas, 'subtotal')), 2)];
    }

    private function crearPedidoDeMostrador(float $total, string $metodo, string $cliente, string $telefono, ?int $turno): array {
        $numero = 'ZR-' . date('Ymd') . '-' . strtoupper(substr(bin2hex(random_bytes(3)), 0, 5));
        $entrega = json_encode(array_filter(['nombre' => $cliente, 'direccion' => 'Entregado en la tienda', 'telefono' => $telefono]), JSON_UNESCAPED_UNICODE);
        $this->ejecutar("INSERT INTO orders (order_number, status, total_amount, shipping_amount, tax_amount, discount_amount, billing_address, shipping_address, payment_method, payment_status, channel, counter_name, shift_id)
            VALUES (?, 'delivered', ?, 0, 0, 0, ?, ?, ?, 'paid', 'mostrador', ?, ?)", [$numero, $total, $entrega, $entrega, $metodo, $cliente ?: null, $turno]);
        return ['id' => (int)$this->db->lastInsertId(), 'numero' => $numero];
    }

    /** Descuenta las líneas dentro de la transacción en curso; si falta una, no sale ninguna. */
    private function sacarDelStock(array $lineas, string $motivo, ?int $pedido = null): void {
        foreach ($lineas as $l) {
            $stock = (int)$this->valor('SELECT stock FROM product_variants WHERE id = ? FOR UPDATE', [$l['variante_id']]);
            if ($stock < $l['cantidad']) {
                $this->db->rollBack();
                $this->error("Solo quedan $stock de {$l['nombre']} ({$l['talla']}, {$l['color']})", 409);
            }
            $this->moverStock($l['variante_id'], -$l['cantidad'], 'sale', $motivo, $pedido);
        }
    }

    private function vender(): never {
        $cuenta = $this->calcularMostrador();
        if (!empty($this->cuerpo['cotizar'])) $this->responder($cuenta);
        if (!empty($this->cuerpo['apartar'])) $this->apartar($cuenta);
        $metodo = $this->dato('metodo');
        if (!in_array($metodo, self::METODOS_CAJA, true)) $this->error('Elige la forma de pago', 422, ['metodo' => 'Elige una opción de la lista']);
        $cliente = mb_substr((string)$this->dato('cliente'), 0, 120);
        $this->db->beginTransaction();
        ['id' => $id, 'numero' => $numero] = $this->crearPedidoDeMostrador($cuenta['total'], $metodo, $cliente, mb_substr((string)$this->dato('telefono'), 0, 30), $this->cajaAbierta()['id'] ?? null);
        $this->sacarDelStock($cuenta['lineas'], 'Venta en mostrador', $id);
        foreach ($cuenta['lineas'] as $l) {
            $this->ejecutar('INSERT INTO order_items (order_id, product_id, quantity, price, total, size, color_name) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [$id, $l['prenda_id'], $l['cantidad'], $l['precio'], $l['subtotal'], $l['talla'], $l['color']]);
        }
        $this->auditar('vender', 'pedidos', $id, $numero);
        $this->db->commit();
        $this->responder(['id' => $id, 'numero' => $numero, 'total' => $cuenta['total']], 201);
    }
}
