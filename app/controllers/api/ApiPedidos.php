<?php
/** Compra: totales calculados en el servidor, cupones, existencias y devoluciones. */
trait ApiPedidos {

    private function zonas() {
        return array_map(fn($z) => [
            'id' => (int)$z['id'], 'nombre' => $z['name'], 'pais' => $z['country'], 'costo' => (float)$z['cost'],
            'gratisDesde' => $z['free_from'] === null ? null : (float)$z['free_from'], 'plazo' => $z['eta'],
        ], $this->consultar('SELECT * FROM shipping_zones WHERE is_active = 1 ORDER BY id'));
    }

    /** Importes del carrito actual con la zona y el cupón elegidos. */
    private function calcular($lineas, $zonaId, $codigo) {
        $subtotal = array_sum(array_map(fn($l) => $l['precio'] * $l['cantidad'], $lineas));
        $zonas = $this->zonas();
        $zona = null;
        foreach ($zonas as $z) {
            if ($z['id'] === (int)$zonaId) $zona = $z;
        }
        $zona = $zona ?? ($zonas[0] ?? ['id' => null, 'nombre' => '', 'costo' => 3.95, 'gratisDesde' => 30.0]);
        $envio = $zona['gratisDesde'] !== null && $subtotal >= $zona['gratisDesde'] ? 0.0 : $zona['costo'];
        $descuento = 0.0;
        $cupon = null;
        $aviso = null;

        $codigo = strtoupper(trim((string)$codigo));
        if ($codigo !== '') {
            $fila = $this->uno('SELECT * FROM coupons WHERE code = ? AND is_active = 1
                AND (starts_at IS NULL OR starts_at <= CURDATE()) AND (ends_at IS NULL OR ends_at >= CURDATE())', [$codigo]);
            if (!$fila) $aviso = 'Ese cupón no existe o ya venció';
            elseif ($fila['max_uses'] !== null && $fila['used_count'] >= $fila['max_uses']) $aviso = 'Ese cupón ya alcanzó su límite de usos';
            elseif ($subtotal < (float)$fila['min_amount']) $aviso = 'Este cupón pide una compra mínima de ' . number_format((float)$fila['min_amount'], 2, ',', '.') . ' €';
            else {
                $cupon = $fila['code'];
                if ($fila['type'] === 'percent') $descuento = round($subtotal * (float)$fila['value'] / 100, 2);
                elseif ($fila['type'] === 'amount') $descuento = min($subtotal, (float)$fila['value']);
                else $envio = 0.0;
            }
        }
        return ['subtotal' => round($subtotal, 2), 'envio' => $envio, 'descuento' => $descuento, 'total' => round($subtotal - $descuento + $envio, 2),
            'cupon' => $cupon, 'aviso' => $aviso, 'zona' => $zona['id'], 'zonaNombre' => $zona['nombre']];
    }

    /** GET /api/totales?zona=&cupon= */
    public function totales() {
        $this->json($this->calcular($this->lineasCarrito(), $_GET['zona'] ?? 0, $_GET['cupon'] ?? ''));
    }

    private function crearPedido() {
        $usuarioId = $this->usuarioId();
        if ($usuarioId === null) $this->error('Inicia sesión para confirmar el pedido', 401);

        $datos = [];
        foreach (['nombre' => 120, 'direccion' => 255, 'ciudad' => 100, 'codigoPostal' => 20, 'pais' => 100] as $clave => $maximo) {
            $datos[$clave] = mb_substr(trim((string)$this->entrada($clave, '')), 0, $maximo);
            if ($datos[$clave] === '') $this->error('Completa la dirección de envío');
        }
        $datos['telefono'] = mb_substr(trim((string)$this->entrada('telefono', '')), 0, 30);
        $metodo = (string)$this->entrada('metodoPago', 'tarjeta');
        if (!in_array($metodo, ['tarjeta', 'paypal', 'contra-reembolso'], true)) $this->error('Elige un método de pago');

        $lineas = $this->lineasCarrito();
        if (count($lineas) === 0) $this->error('El carrito está vacío');
        $cuenta = $this->calcular($lineas, $this->entrada('zona', 0), $this->entrada('cupon', ''));
        if ($cuenta['aviso'] !== null) $this->error($cuenta['aviso'], 409);
        $datos['zona'] = $cuenta['zonaNombre'];

        $numero = 'ZR-' . date('Ymd') . '-' . strtoupper(substr(bin2hex(random_bytes(3)), 0, 5));
        $direccion = json_encode($datos, JSON_UNESCAPED_UNICODE);
        $db = Database::connect();
        $db->beginTransaction();
        try {
            $hacer = function ($sql, $valores) use ($db) {
                $consulta = $db->prepare($sql);
                $consulta->execute($valores);
                return $consulta;
            };
            if ($cuenta['cupon'] !== null) {
                $uso = $hacer('UPDATE coupons SET used_count = used_count + 1 WHERE code = ? AND (max_uses IS NULL OR used_count < max_uses)', [$cuenta['cupon']]);
                if ($uso->rowCount() === 0) throw new DomainException('Ese cupón ya alcanzó su límite de usos');
            }
            $hacer('INSERT INTO orders (user_id, order_number, status, total_amount, shipping_amount, tax_amount, discount_amount,
                    billing_address, shipping_address, payment_method, payment_status, coupon_code) VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?)',
                [$usuarioId, $numero, 'pending', $cuenta['total'], $cuenta['envio'], $cuenta['descuento'], $direccion, $direccion, $metodo, 'pending', $cuenta['cupon']]);
            $pedido = (int)$db->lastInsertId();
            // Siempre en el mismo orden: dos compras a la vez esperan su turno y no se bloquean entre sí.
            usort($lineas, fn($a, $b) => $a['productoId'] <=> $b['productoId']);
            foreach ($lineas as $linea) {
                $this->descontar($hacer, $linea, $pedido);
                $hacer('INSERT INTO order_items (order_id, product_id, quantity, price, total, size, color_name) VALUES (?, ?, ?, ?, ?, ?, ?)',
                    [$pedido, $linea['productoId'], $linea['cantidad'], $linea['precio'], round($linea['precio'] * $linea['cantidad'], 2), $linea['talla'], $linea['color']]);
            }
            $hacer('DELETE FROM cart_items WHERE session_id = ?', [$this->sesionId()]);
            $db->commit();
        } catch (DomainException $motivo) {
            $db->rollBack();
            $this->error($motivo->getMessage(), 409);
        } catch (PDOException $fallo) {
            $db->rollBack();
            error_log('Error al crear el pedido: ' . $fallo->getMessage());
            $this->error('No se pudo crear el pedido', 500);
        }
        $this->json(['pedido' => ['numero' => $numero, 'total' => $cuenta['total'], 'estado' => 'pending']]);
    }

    private function descontar($hacer, $linea, $pedido) {
        $hacer('SELECT id FROM products WHERE id = ? FOR UPDATE', [$linea['productoId']]);
        $variante = $hacer('SELECT id, stock FROM product_variants WHERE product_id = ? AND size = ? AND color_name = ? LIMIT 1 FOR UPDATE',
            [$linea['productoId'], $linea['talla'], $linea['color']])->fetch();
        $nombre = "{$linea['nombre']} ({$linea['talla']}, {$linea['color']})";
        if (!$variante) throw new DomainException("$nombre ya no está disponible");
        if ($variante['stock'] < $linea['cantidad']) {
            throw new DomainException($variante['stock'] > 0 ? "De $nombre quedan {$variante['stock']} unidades" : "$nombre está agotada");
        }
        $queda = $variante['stock'] - $linea['cantidad'];
        $hacer('UPDATE product_variants SET stock = ? WHERE id = ?', [$queda, $variante['id']]);
        $hacer("INSERT INTO stock_movements (product_id, variant_id, type, quantity, stock_after, reason, order_id, user_name) VALUES (?, ?, 'sale', ?, ?, 'Venta en la tienda', ?, 'Tienda')",
            [$linea['productoId'], $variante['id'], -$linea['cantidad'], $queda, $pedido]);
        $hacer('UPDATE products SET stock_quantity = (SELECT COALESCE(SUM(stock), 0) FROM product_variants WHERE product_id = ?) WHERE id = ?', [$linea['productoId'], $linea['productoId']]);
    }

    private function pedidosDelUsuario() {
        $filas = $this->consultar('SELECT o.*, r.status AS devolucion, r.resolution AS resolucion FROM orders o
            LEFT JOIN order_returns r ON r.id = (SELECT MAX(id) FROM order_returns WHERE order_id = o.id)
            WHERE o.user_id = ? ORDER BY o.id DESC', [$this->usuarioId()]);
        return array_map(fn($fila) => [
            'numero' => $fila['order_number'], 'estado' => $fila['status'], 'pago' => $fila['payment_status'],
            'total' => (float)$fila['total_amount'], 'envio' => (float)$fila['shipping_amount'], 'descuento' => (float)$fila['discount_amount'],
            'cupon' => $fila['coupon_code'], 'motivo' => $fila['cancel_reason'], 'seguimiento' => $fila['tracking_code'],
            'devolucion' => $fila['devolucion'], 'resolucion' => $fila['resolucion'], 'fecha' => $fila['created_at'],
            'direccion' => json_decode($fila['shipping_address'], true),
            'items' => array_map(fn($item) => [
                'productoId' => (int)$item['product_id'], 'nombre' => $item['name'] ?? 'Producto', 'talla' => $item['size'], 'color' => $item['color_name'],
                'imagen' => $this->imagenProducto((int)$item['product_id'], $item['image'] ?? ''),
                'cantidad' => (int)$item['quantity'], 'precio' => (float)$item['price'], 'total' => (float)$item['total'],
            ], $this->consultar('SELECT oi.*, p.name, p.image FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ? ORDER BY oi.id', [(int)$fila['id']])),
        ], $filas);
    }

    /** POST /api/seguimiento { numero, email }: estado de un pedido sin iniciar sesión y sin datos personales. */
    public function seguimiento() {
        if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') $this->error('Método no permitido', 405);
        $fila = $this->uno('SELECT o.order_number, o.status, o.tracking_code, o.cancel_reason, o.created_at, o.updated_at, (SELECT SUM(quantity) FROM order_items WHERE order_id = o.id) AS prendas
            FROM orders o JOIN users u ON u.id = o.user_id WHERE o.order_number = ? AND u.email = ?',
            [strtoupper(trim((string)$this->entrada('numero', ''))), $this->correoValido()]);
        if (!$fila) $this->error('No hay ningún pedido con ese número y ese correo', 404);
        $this->json(['numero' => $fila['order_number'], 'estado' => $fila['status'], 'seguimiento' => $fila['tracking_code'], 'motivo' => $fila['cancel_reason'],
            'fecha' => $fila['created_at'], 'actualizado' => $fila['updated_at'], 'prendas' => (int)$fila['prendas']]);
    }

    /** POST /api/devoluciones  { numero, motivo, detalle } */
    public function devoluciones() {
        if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') $this->error('Método no permitido', 405);
        if ($this->usuarioId() === null) $this->error('Inicia sesión para pedir una devolución', 401);
        $pedido = $this->uno('SELECT id, status, updated_at FROM orders WHERE order_number = ? AND user_id = ?', [(string)$this->entrada('numero', ''), $this->usuarioId()]);
        if (!$pedido) $this->error('No encontramos ese pedido', 404);
        if ($pedido['status'] !== 'delivered') $this->error('Solo se devuelven pedidos entregados', 409);
        $dias = (int)($this->uno("SELECT value FROM settings WHERE name = 'dias_devolucion'")['value'] ?? 30);
        if (strtotime($pedido['updated_at']) < strtotime("-$dias days")) $this->error("El plazo de $dias días ya venció", 409);
        if ($this->uno("SELECT id FROM order_returns WHERE order_id = ? AND status <> 'rejected'", [$pedido['id']])) $this->error('Ese pedido ya tiene una devolución en curso', 409);
        $motivo = (string)$this->entrada('motivo', '');
        if (!in_array($motivo, ['No me queda bien', 'No es lo que esperaba', 'Llegó con un defecto', 'Recibí otra prenda', 'Cambié de opinión'], true)) $this->error('Elige un motivo');
        $this->ejecutar('INSERT INTO order_returns (order_id, user_id, reason, detail) VALUES (?, ?, ?, ?)',
            [$pedido['id'], $this->usuarioId(), $motivo, mb_substr(trim((string)$this->entrada('detalle', '')), 0, 1000) ?: null]);
        $this->json(['estado' => 'requested']);
    }
}
