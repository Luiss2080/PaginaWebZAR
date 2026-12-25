<?php
/** Acciones con reglas propias: estados, existencias, reseñas, perfil y ajustes. */
trait PanelAcciones {

    private const PASOS_PEDIDO = ['pending' => ['processing', 'cancelled'], 'processing' => ['shipped', 'cancelled'], 'shipped' => ['delivered'], 'delivered' => [], 'cancelled' => []];
    private const PASOS_DEVOLUCION = ['requested' => ['approved', 'rejected'], 'approved' => ['received', 'rejected'], 'received' => ['refunded'], 'refunded' => [], 'rejected' => []];
    private const AJUSTES = ['tienda_nombre' => 80, 'tienda_horario' => 120, 'dias_devolucion' => 'entero', 'stock_minimo' => 'entero', 'whatsapp' => 20, 'meta_mensual' => 'importe'];

    private function accionar(string $recurso, int $id, string $accion): never {
        $d = self::definicion($recurso);
        if (empty($d['tabla'])) $this->error('Acción no disponible', 404);
        $this->registro($d, $id);
        $this->db->beginTransaction();
        $this->valor("SELECT id FROM {$d['tabla']} WHERE id = ? FOR UPDATE", [$id]);
        $fila = $this->registro($d, $id);
        $detalle = match ("$recurso/$accion") {
            'pedidos/estado' => $this->moverPedido($id, $fila['estado']),
            'pedidos/pago' => $this->marcarPago($id, $fila),
            'devoluciones/estado' => $this->moverDevolucion($id, $fila),
            'inventario/ajustar' => $this->ajustarStock($id, $fila),
            'resenas/estado' => $this->cambiarEstado('reviews', $id, ['approved', 'rejected', 'pending']),
            'resenas/responder' => $this->anotar('reviews', 'reply', $id, 'respuesta'),
            'mensajes/estado' => $this->cambiarEstado('contact_messages', $id, ['new', 'read', 'answered', 'archived']),
            'mensajes/nota' => $this->anotar('contact_messages', 'internal_note', $id, 'nota_interna'),
            'gastos/pagar' => $this->pagarGasto($id, $fila),
            'gastos/repetir' => $this->repetirGasto($fila),
            'tareas/estado' => $this->moverTarea($id, $fila['estado']),
            default => $this->accionCaja("$recurso/$accion", $id, $fila) ?? $this->accionDinero("$recurso/$accion", $id, $fila) ?? $this->accionOrganizacion("$recurso/$accion", $id, $fila)
                ?? $this->error('Acción no disponible', 404),
        };
        $this->auditar($accion, $recurso, $id, $detalle);
        $this->db->commit();
        $this->responder(['registro' => $this->registro($d, $id)]);
    }

    private function cambiarEstado(string $tabla, int $id, array $validos): string {
        $estado = $this->dato('estado');
        if (!in_array($estado, $validos, true)) $this->error('Estado no válido', 422);
        $this->ejecutar("UPDATE $tabla SET status = ? WHERE id = ?", [$estado, $id]);
        return $estado;
    }

    private function anotar(string $tabla, string $columna, int $id, string $clave): string {
        $texto = mb_substr((string)$this->dato($clave), 0, 2000);
        $this->ejecutar("UPDATE $tabla SET $columna = ? WHERE id = ?", [$texto === '' ? null : $texto, $id]);
        return mb_substr($texto, 0, 200);
    }

    private function moverPedido(int $id, string $actual): string {
        $nuevo = $this->dato('estado');
        if (!in_array($nuevo, self::PASOS_PEDIDO[$actual] ?? [], true)) $this->error('El pedido no puede pasar a ese estado', 409);
        $motivo = mb_substr((string)$this->dato('motivo'), 0, 250);
        if ($nuevo === 'cancelled') {
            if ($motivo === '') $this->error('Indica el motivo de la anulación', 422, ['motivo' => 'Este dato es obligatorio']);
            foreach ($this->filas("SELECT product_id, variant_id, -quantity AS unidades FROM stock_movements WHERE order_id = ? AND type = 'sale'", [$id]) as $salida) {
                $this->moverStock((int)$salida['variant_id'], (int)$salida['unidades'], 'return', 'Pedido anulado', $id);
            }
        }
        $this->ejecutar('UPDATE orders SET status = ?, cancel_reason = COALESCE(?, cancel_reason), tracking_code = COALESCE(?, tracking_code) WHERE id = ?',
            [$nuevo, $nuevo === 'cancelled' ? $motivo : null, $this->dato('seguimiento') ?: null, $id]);
        return $motivo === '' ? "$actual > $nuevo" : "$actual > $nuevo · $motivo";
    }

    private function marcarPago(int $id, array $fila): string {
        $pago = $this->dato('pago');
        $validos = ['pending' => ['paid', 'failed'], 'failed' => ['paid'], 'paid' => ['refunded'], 'refunded' => []];
        if (!in_array($pago, $validos[$fila['pago']] ?? [], true)) $this->error('Ese cambio de pago no corresponde', 409);
        $this->ejecutar('UPDATE orders SET payment_status = ? WHERE id = ?', [$pago, $id]);
        return "{$fila['pago']} > $pago";
    }

    private function moverDevolucion(int $id, array $fila): string {
        $nuevo = $this->dato('estado');
        if (!in_array($nuevo, self::PASOS_DEVOLUCION[$fila['estado']] ?? [], true)) $this->error('La devolución no puede pasar a ese estado', 409);
        $nota = mb_substr((string)$this->dato('motivo'), 0, 1000);
        if ($nuevo === 'rejected' && $nota === '') $this->error('Explica por qué se rechaza', 422, ['motivo' => 'Este dato es obligatorio']);
        $this->ejecutar('UPDATE order_returns SET status = ?, resolution = COALESCE(?, resolution) WHERE id = ?', [$nuevo, $nota ?: null, $id]);
        $pedido = (int)$fila['pedido_id'];
        if ($nuevo === 'received') {
            foreach ($this->filas("SELECT variant_id, -quantity AS unidades FROM stock_movements WHERE order_id = ? AND type = 'sale'", [$pedido]) as $salida) {
                $this->moverStock((int)$salida['variant_id'], (int)$salida['unidades'], 'return', 'Devolución recibida', $pedido);
            }
        }
        if ($nuevo === 'refunded') $this->ejecutar("UPDATE orders SET payment_status = 'refunded' WHERE id = ?", [$pedido]);
        return "{$fila['estado']} > $nuevo";
    }

    private function ajustarStock(int $id, array $fila): string {
        $tipo = $this->dato('tipo');
        $cantidad = $this->dato('cantidad');
        if (!in_array($tipo, ['in', 'out', 'adjust'], true)) $this->error('Elige el tipo de movimiento', 422);
        if (!ctype_digit((string)$cantidad) || (int)$cantidad > 100000 || ($tipo !== 'adjust' && (int)$cantidad === 0)) {
            $this->error('Revisa la cantidad', 422, ['cantidad' => 'Escribe un número entero']);
        }
        $cambio = ['in' => (int)$cantidad, 'out' => -(int)$cantidad, 'adjust' => (int)$cantidad - (int)$fila['stock']][$tipo];
        if ($fila['stock'] + $cambio < 0) $this->error("Solo hay {$fila['stock']} unidades", 422, ['cantidad' => "Hay {$fila['stock']} disponibles"]);
        $motivo = mb_substr((string)$this->dato('motivo'), 0, 200);
        $this->moverStock($id, $cambio, $tipo, $motivo, null);
        return trim(sprintf('%+d unidades. %s', $cambio, $motivo));
    }

    private function moverStock(int $variante, int $cambio, string $tipo, string $motivo, ?int $pedido): void {
        $this->ejecutar('UPDATE product_variants SET stock = GREATEST(0, stock + ?) WHERE id = ?', [$cambio, $variante]);
        $fila = $this->una('SELECT product_id, stock FROM product_variants WHERE id = ?', [$variante]);
        if (!$fila) return;
        $this->ejecutar('INSERT INTO stock_movements (product_id, variant_id, type, quantity, stock_after, reason, order_id, user_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [$fila['product_id'], $variante, $tipo, $cambio, $fila['stock'], $motivo ?: null, $pedido, $this->yo['nombre']]);
        $this->sumarStock((int)$fila['product_id']);
    }

    private function sumarStock(int $producto): void {
        $this->ejecutar('UPDATE products SET stock_quantity = (SELECT COALESCE(SUM(stock), 0) FROM product_variants WHERE product_id = ?) WHERE id = ?', [$producto, $producto]);
    }

    private function reglasPropias(string $recurso, array $c, ?int $id): array {
        $e = [];
        if ($recurso === 'prendas' && isset($c['sale_price'], $c['price']) && $c['sale_price'] >= $c['price']) $e['precio_oferta'] = 'Debe ser menor que el precio';
        if ($recurso === 'cupones') {
            if (($c['type'] ?? '') === 'percent' && ($c['value'] ?? 0) > 100) $e['valor'] = 'El porcentaje no puede superar 100';
            if (isset($c['type']) && $c['type'] !== 'shipping' && ($c['value'] ?? 0) <= 0) $e['valor'] = 'Escribe un valor mayor que 0';
        }
        if (!empty($c['starts_at']) && !empty($c['ends_at']) && $c['ends_at'] < $c['starts_at']) $e['termina'] = 'Debe ser posterior al inicio';
        if ($recurso === 'equipo') {
            $clave = (string)($this->cuerpo['clave'] ?? '');
            if ($id === null && $clave === '') $e['clave'] = 'Este dato es obligatorio';
            elseif ($clave !== '' && strlen($clave) < 8) $e['clave'] = 'Usa al menos 8 caracteres';
            if ($id === $this->yo['id'] && (($c['is_active'] ?? 1) == 0 || ($c['role'] ?? 'admin') !== 'admin')) $e['rol'] = 'No puedes quitarte tu propio acceso';
        }
        return $e;
    }

    /** Fotos y variantes que acompañan a la ficha de una prenda. */
    private function completarPrenda(int $id, bool $alta): void {
        if (array_key_exists('imagen', $this->cuerpo) && ($foto = (string)$this->dato('imagen')) !== '') {
            if (!preg_match('#^(/(?!/)|https://)#', $foto)) $this->error('Revisa la foto', 422, ['imagen' => 'Usa /img/archivo.jpg o una dirección https']);
            $primera = $this->valor('SELECT id FROM product_images WHERE product_id = ? ORDER BY sort_order, id LIMIT 1', [$id]);
            $primera ? $this->ejecutar('UPDATE product_images SET image_url = ? WHERE id = ?', [$foto, $primera])
                : $this->ejecutar('INSERT INTO product_images (product_id, image_url, sort_order) VALUES (?, ?, 0)', [$id, $foto]);
            $this->ejecutar('UPDATE products SET image = ? WHERE id = ?', [$foto, $id]);
        }
        if (!$alta) return;
        $tallas = array_slice(array_filter(array_map('trim', explode(',', (string)$this->dato('tallas', 'Única')))), 0, 12) ?: ['Única'];
        $nuevo = $this->db->prepare('INSERT INTO product_variants (product_id, size, color_name, color_hex, stock) VALUES (?, ?, ?, ?, 0)');
        $tono = (string)$this->dato('tono', '#141210');
        foreach ($tallas as $talla) $nuevo->execute([$id, mb_substr($talla, 0, 20), mb_substr((string)$this->dato('color') ?: 'Negro', 0, 50), preg_match('/^#[0-9a-f]{6}$/i', $tono) ? $tono : '#141210']);
    }

    private function miPerfil(): array {
        return $this->una('SELECT first_name AS nombres, last_name AS apellidos, email AS correo, phone AS telefono, role AS rol, last_login_at AS ultimo_ingreso, created_at AS fecha FROM users WHERE id = ?', [$this->yo['id']])
            + ['actividad' => $this->filas('SELECT action AS accion, entity AS entidad, detail AS detalle, created_at AS fecha FROM audit_log WHERE user_id = ? ORDER BY id DESC LIMIT 12', [$this->yo['id']])];
    }

    private function guardarPerfil(): never {
        $nombres = mb_substr((string)$this->dato('nombres'), 0, 100);
        if ($nombres === '') $this->error('Revisa los campos marcados', 422, ['nombres' => 'Este dato es obligatorio']);
        $nueva = (string)($this->cuerpo['clave_nueva'] ?? '');
        if ($nueva !== '') {
            if (strlen($nueva) < 8) $this->error('Revisa los campos marcados', 422, ['clave_nueva' => 'Usa al menos 8 caracteres']);
            if (!password_verify((string)($this->cuerpo['clave_actual'] ?? ''), (string)$this->valor('SELECT password FROM users WHERE id = ?', [$this->yo['id']]))) {
                $this->error('Revisa los campos marcados', 422, ['clave_actual' => 'La contraseña actual no coincide']);
            }
            $this->ejecutar('UPDATE users SET password = ? WHERE id = ?', [password_hash($nueva, PASSWORD_DEFAULT), $this->yo['id']]);
        }
        $this->ejecutar('UPDATE users SET first_name = ?, last_name = ?, phone = ? WHERE id = ?',
            [$nombres, mb_substr((string)$this->dato('apellidos'), 0, 100), mb_substr((string)$this->dato('telefono'), 0, 20) ?: null, $this->yo['id']]);
        $this->auditar('editar', 'perfil', $this->yo['id'], $nueva !== '' ? 'Datos y contraseña' : 'Datos personales');
        $this->responder($this->miPerfil());
    }

    private function ajustes(): array {
        return array_column($this->filas('SELECT name, value FROM settings'), 'value', 'name');
    }

    private function guardarAjustes(): never {
        $errores = $nuevos = [];
        foreach (self::AJUSTES as $clave => $regla) {
            if (!array_key_exists($clave, $this->cuerpo)) continue;
            $v = (string)$this->dato($clave);
            $valido = match ($regla) {
                'entero' => ctype_digit($v),
                'importe' => $v === '' || (is_numeric($v) && $v >= 0 && $v < 10000000),
                default => $v !== '' && mb_strlen($v) <= $regla,
            };
            if (!$valido) $errores[$clave] = 'Revisa este valor';
            else $nuevos[$clave] = $v;
        }
        if ($errores) $this->error('Revisa los campos marcados', 422, $errores);
        foreach ($nuevos as $clave => $v) $this->ejecutar('INSERT INTO settings (name, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)', [$clave, $v]);
        $this->auditar('editar', 'ajustes', null, implode(', ', array_keys($nuevos)));
        $this->responder($this->ajustes());
    }
}
