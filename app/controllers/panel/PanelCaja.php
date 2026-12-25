<?php
/** Caja por turno y apartados con señal. La caja cuenta solo el efectivo. */
trait PanelCaja {

    private const ABONADO = '(SELECT COALESCE(SUM(b.amount), 0) FROM layaway_payments b WHERE b.layaway_id = t.id)';
    private const METODOS_CAJA = ['efectivo', 'tarjeta', 'bizum'];

    private static function modulosCaja(string $clave): ?array {
        $suma = fn($tabla, $columna, $donde) => "(SELECT COALESCE(SUM(x.$columna), 0) FROM $tabla x WHERE x.shift_id = t.id AND $donde)";
        $ventas = $suma('orders', 'total_amount', "x.payment_method = 'efectivo' AND x.payment_status = 'paid' AND x.status <> 'cancelled'");
        $abonos = $suma('layaway_payments', 'amount', "x.method = 'efectivo'");
        $entradas = $suma('cash_movements', 'amount', "x.type = 'entrada'");
        $retiros = $suma('cash_movements', 'amount', "x.type <> 'entrada'");
        $abonado = self::ABONADO;
        return [
            'caja' => [
                'tabla' => 'cash_shifts', 'nombre' => 'turno', 'desde' => 'cash_shifts t', 'autor' => true, 'sin_edicion' => true,
                'select' => "t.id, CONCAT('T-', t.id) AS numero, t.user_name AS persona, t.opening AS fondo, $ventas AS ventas, $abonos AS abonos, $entradas AS entradas, $retiros AS retiros,
                    COALESCE(t.expected, t.opening + $ventas + $abonos + $entradas - $retiros) AS esperado, t.counted AS contado, t.counted - t.expected AS diferencia, t.note AS nota,
                    t.created_at AS fecha, t.closed_at AS cerrado_en, t.closed_by AS cerrado_por",
                'estado' => "IF(t.closed_at IS NULL, 'abierta', 'cerrada')", 'buscar' => ['t.id', 't.user_name', 't.note'], 'filtros' => [], 'fecha' => 't.created_at',
                'orden' => ['fecha' => 't.created_at', 'numero' => 't.id'], 'campos' => ['fondo' => ['opening', 'decimal', true]],
            ],
            'apartados' => [
                'tabla' => 'layaways', 'nombre' => 'apartado', 'desde' => 'layaways t',
                'select' => "t.id, CONCAT('A-', t.id) AS numero, t.customer AS cliente, t.phone AS telefono, t.total, $abonado AS abonado, t.total - $abonado AS saldo, t.due_on AS vence,
                    t.cancel_reason AS motivo, t.order_id AS pedido_id, t.user_name AS persona, t.created_at AS fecha",
                'estado' => "CASE WHEN t.status <> 'activo' THEN t.status WHEN $abonado >= t.total THEN 'listo' WHEN t.due_on < CURDATE() THEN 'vencido' ELSE 'apartado' END",
                'buscar' => ['t.id', 't.customer', 't.phone'], 'filtros' => [], 'fecha' => 't.due_on',
                'orden' => ['vence' => 't.due_on', 'total' => 't.total', 'fecha' => 't.created_at', 'cliente' => 't.customer'],
            ],
        ][$clave] ?? null;
    }

    private function relacionCaja(string $recurso, int $id): ?array {
        return match ($recurso) {
            'caja' => ['movimientos' => $this->filas("SELECT * FROM (
                SELECT 'venta' AS tipo, id AS enlace, total_amount AS importe, payment_method AS metodo, CONCAT('Venta ', order_number) AS motivo, COALESCE(counter_name, '') AS persona, created_at AS fecha FROM orders WHERE shift_id = ? AND status <> 'cancelled' AND payment_status = 'paid'
                UNION ALL SELECT 'abono', layaway_id, amount, method, CONCAT('Abono del apartado A-', layaway_id), user_name, created_at FROM layaway_payments WHERE shift_id = ?
                UNION ALL SELECT type, NULL, amount, 'efectivo', reason, user_name, created_at FROM cash_movements WHERE shift_id = ?) m ORDER BY fecha DESC LIMIT 200", [$id, $id, $id])],
            'apartados' => [
                'lineas' => $this->filas('SELECT i.product_id AS prenda_id, i.name AS prenda, i.size AS talla, i.color_name AS color, i.quantity AS cantidad, i.price AS precio, i.total,
                    (SELECT image_url FROM product_images f WHERE f.product_id = i.product_id ORDER BY sort_order, id LIMIT 1) AS imagen FROM layaway_items i WHERE i.layaway_id = ?', [$id]),
                'abonos' => $this->filas('SELECT amount AS importe, method AS metodo, user_name AS persona, created_at AS fecha FROM layaway_payments WHERE layaway_id = ? ORDER BY id', [$id]),
            ],
            default => null,
        };
    }

    private function accionCaja(string $clave, int $id, array $fila): ?string {
        return match ($clave) {
            'caja/mover' => $this->moverCaja($id, $fila), 'caja/cerrar' => $this->cerrarCaja($id, $fila),
            'apartados/abonar' => $this->abonar($id, $fila), 'apartados/entregar' => $this->entregarApartado($id, $fila),
            'apartados/anular' => $this->anularApartado($id, $fila), 'apartados/prorrogar' => $this->prorrogar($id, $fila),
            default => null,
        };
    }

    private function cajaAbierta(): ?array {
        return $this->una("SELECT id, CONCAT('T-', id) AS numero, user_name AS persona, created_at AS fecha FROM cash_shifts WHERE closed_at IS NULL");
    }

    /** Valida el cuerpo de una acción y corta con los errores marcados. */
    private function pedir(array $campos, string $mensaje = 'Revisa los datos marcados', array $propios = []): array {
        [$columnas, $errores] = $this->validar($campos, true);
        foreach ($propios as $clave => $regla) if (!isset($errores[$clave]) && ($fallo = $regla($columnas))) $errores[$clave] = $fallo;
        if ($errores) $this->error($mensaje, 422, $errores);
        return $columnas;
    }

    private function exigirTurno(array $fila): void {
        if ($fila['estado'] === 'cerrada') $this->error('Ese turno ya está cerrado', 409);
    }

    private function anotarCaja(int $turno, string $tipo, float $importe, string $motivo): void {
        $this->ejecutar('INSERT INTO cash_movements (shift_id, type, amount, reason, user_name) VALUES (?, ?, ?, ?, ?)', [$turno, $tipo, $importe, $motivo, $this->yo['nombre']]);
    }

    private function moverCaja(int $id, array $fila): string {
        $this->exigirTurno($fila);
        $gasto = $this->dato('tipo') === 'gasto';
        $c = $this->pedir(['tipo' => ['tipo', 'lista', true, ['entrada', 'retiro', 'gasto']], 'importe' => ['importe', 'decimal', true], 'motivo' => ['motivo', 'texto', true, 160]]
            + ($gasto ? ['rubro' => ['rubro', 'lista', true, self::RUBROS]] : []), propios: ['importe' => fn($c) => match (true) {
                round($c['importe'], 2) <= 0 => 'Escribe un importe mayor que 0',
                ($c['tipo'] ?? '') !== 'entrada' && round($c['importe'], 2) > round($fila['esperado'], 2) => 'No hay tanto efectivo en la caja',
                default => null,
            }]);
        $this->anotarCaja($id, $c['tipo'], (float)$c['importe'], $c['motivo']);
        if ($gasto) $this->ejecutar('INSERT INTO expenses (concept, category, amount, due_on, is_paid, note, user_name) VALUES (?, ?, ?, ?, 1, ?, ?)',
            [$c['motivo'], $c['rubro'], $c['importe'], date('Y-m-d'), "Pagado desde la caja {$fila['numero']}", $this->yo['nombre']]);
        return ['entrada' => 'Entrada', 'retiro' => 'Retiro', 'gasto' => 'Gasto'][$c['tipo']] . ": {$c['motivo']}";
    }

    private function cerrarCaja(int $id, array $fila): string {
        $this->exigirTurno($fila);
        $c = $this->pedir(['contado' => ['contado', 'decimal', true], 'nota' => ['nota', 'largo', false]], 'Revisa el arqueo');
        if (round($c['contado'] - $fila['esperado'], 2) != 0 && empty($c['nota'])) $this->error('Revisa el arqueo', 422, ['nota' => 'Hay una diferencia: explica a qué se debe']);
        $this->ejecutar('UPDATE cash_shifts SET expected = ?, counted = ?, note = ?, closed_at = NOW(), closed_by = ? WHERE id = ?', [$fila['esperado'], $c['contado'], $c['nota'] ?? null, $this->yo['nombre'], $id]);
        return 'abierta > cerrada';
    }

    private function cobrarAbono(int $id, float $importe, string $metodo): void {
        $this->ejecutar('INSERT INTO layaway_payments (layaway_id, amount, method, shift_id, user_name) VALUES (?, ?, ?, ?, ?)', [$id, $importe, $metodo, $this->cajaAbierta()['id'] ?? null, $this->yo['nombre']]);
    }

    private static function noPasada(string $clave): callable {
        return fn($c) => ($c[$clave] ?? '') < date('Y-m-d') ? 'Tiene que ser hoy o después' : null;
    }

    /** Aparta lo que hay en el ticket del mostrador; la cuenta ya viene con los precios del catálogo. */
    private function apartar(array $cuenta): never {
        $c = $this->pedir([
            'cliente' => ['customer', 'texto', true, 120], 'telefono' => ['phone', 'texto', true, 30], 'vence' => ['due_on', 'fecha', true],
            'sena' => ['sena', 'decimal', true], 'metodo' => ['metodo', 'lista', true, self::METODOS_CAJA],
        ], propios: ['vence' => self::noPasada('due_on'), 'sena' => fn($c) => round($c['sena'], 2) <= 0 || round($c['sena'], 2) > $cuenta['total'] ? 'Tiene que ser mayor que 0 y no superar el total' : null]);
        $this->db->beginTransaction();
        $this->ejecutar('INSERT INTO layaways (customer, phone, total, due_on, user_name) VALUES (?, ?, ?, ?, ?)', [$c['customer'], $c['phone'], $cuenta['total'], $c['due_on'], $this->yo['nombre']]);
        $id = (int)$this->db->lastInsertId();
        $this->sacarDelStock($cuenta['lineas'], "Apartado A-$id");
        foreach ($cuenta['lineas'] as $l) {
            $this->ejecutar('INSERT INTO layaway_items (layaway_id, product_id, variant_id, name, size, color_name, quantity, price, total) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [$id, $l['prenda_id'], $l['variante_id'], $l['nombre'], $l['talla'], $l['color'], $l['cantidad'], $l['precio'], $l['subtotal']]);
        }
        $this->cobrarAbono($id, (float)$c['sena'], $c['metodo']);
        $this->auditar('crear', 'apartados', $id, "A-$id");
        $this->db->commit();
        $this->responder(['id' => $id, 'numero' => "A-$id", 'total' => $cuenta['total'], 'sena' => round($c['sena'], 2), 'vence' => $c['due_on']], 201);
    }

    private function exigirVivo(array $fila): void {
        if (in_array($fila['estado'], ['entregado', 'cancelado'], true)) $this->error('Ese apartado ya está terminado', 409);
    }

    private function abonar(int $id, array $fila): string {
        $this->exigirVivo($fila);
        $c = $this->pedir(['importe' => ['importe', 'decimal', true], 'metodo' => ['metodo', 'lista', true, self::METODOS_CAJA]],
            propios: ['importe' => fn($c) => round($c['importe'], 2) <= 0 || round($c['importe'], 2) > round($fila['saldo'], 2) ? 'Tiene que ser mayor que 0 y no superar el saldo' : null]);
        $this->cobrarAbono($id, (float)$c['importe'], $c['metodo']);
        return round($c['importe'], 2) == round($fila['saldo'], 2) ? 'Quedó saldado' : 'Abono registrado';
    }

    private function entregarApartado(int $id, array $fila): string {
        $this->exigirVivo($fila);
        if ($fila['saldo'] > 0) $this->error('Falta cobrar el saldo antes de entregar', 409);
        $metodo = $this->valor('SELECT method FROM layaway_payments WHERE layaway_id = ? ORDER BY id DESC LIMIT 1', [$id]);
        // Sin turno: el efectivo ya entró a la caja con cada abono.
        $pedido = $this->crearPedidoDeMostrador($fila['total'], $metodo, $fila['cliente'], $fila['telefono'], null)['id'];
        $this->ejecutar('INSERT INTO order_items (order_id, product_id, quantity, price, total, size, color_name) SELECT ?, product_id, quantity, price, total, size, color_name FROM layaway_items WHERE layaway_id = ?', [$pedido, $id]);
        // La salida del inventario pasa a ser de este pedido: así una devolución la encuentra.
        $this->ejecutar("UPDATE stock_movements SET order_id = ? WHERE type = 'sale' AND reason = ?", [$pedido, "Apartado {$fila['numero']}"]);
        $this->ejecutar("UPDATE layaways SET status = 'entregado', order_id = ? WHERE id = ?", [$pedido, $id]);
        return "{$fila['estado']} > entregado";
    }

    private function anularApartado(int $id, array $fila): string {
        $this->exigirVivo($fila);
        $motivo = $this->pedir(['motivo' => ['motivo', 'texto', true, 250]], 'Indica por qué se anula')['motivo'];
        $devuelve = !empty($this->cuerpo['devolver']);
        if ($devuelve) {
            $turno = $this->cajaAbierta() ?? $this->error('Abre la caja para devolver la señal', 409);
            $this->anotarCaja((int)$turno['id'], 'retiro', $fila['abonado'], "Señal devuelta del apartado {$fila['numero']}");
        } else {
            $this->ejecutar("INSERT INTO ledger_entries (type, concept, category, amount, entry_on, user_name) VALUES ('ingreso', ?, 'apartados', ?, ?, ?)", ["Señal retenida del apartado {$fila['numero']}", $fila['abonado'], date('Y-m-d'), $this->yo['nombre']]);
        }
        foreach ($this->filas('SELECT variant_id, quantity FROM layaway_items WHERE layaway_id = ? ORDER BY variant_id', [$id]) as $l) $this->moverStock((int)$l['variant_id'], (int)$l['quantity'], 'return', "Apartado {$fila['numero']} anulado", null);
        $this->ejecutar("UPDATE layaways SET status = 'cancelado', cancel_reason = ? WHERE id = ?", [$motivo, $id]);
        return "{$fila['estado']} > cancelado. $motivo. " . ($devuelve ? 'Señal devuelta' : 'Señal retenida');
    }

    private function prorrogar(int $id, array $fila): string {
        $this->exigirVivo($fila);
        $c = $this->pedir(['vence' => ['due_on', 'fecha', true]], propios: ['vence' => self::noPasada('due_on')]);
        $this->ejecutar('UPDATE layaways SET due_on = ? WHERE id = ?', [$c['due_on'], $id]);
        return "Vencía el {$fila['vence']}, ahora el {$c['due_on']}";
    }
}
