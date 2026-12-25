<?php
/** Proveedores, documentos, incidencias, reuniones y lo que cuelga de clientes y cuentas. */
trait PanelOrganizacion {

    private const TIPOS_DOCUMENTO = ['contrato', 'licencia', 'seguro', 'factura', 'garantia', 'otro'];
    private const TIPOS_INCIDENCIA = ['prenda', 'entrega', 'cobro', 'local', 'otro'];
    private const PASOS_INCIDENCIA = ['abierta' => ['en_curso', 'resuelta', 'descartada'], 'en_curso' => ['resuelta', 'descartada'], 'resuelta' => ['abierta'], 'descartada' => ['abierta']];
    private const NOMBRE = "TRIM(CONCAT(u.first_name, ' ', u.last_name))";

    private static function modulosOrganizacion(string $clave): ?array {
        $gastado = fn($pagado) => "(SELECT COALESCE(SUM(g.amount), 0) FROM expenses g WHERE g.vendor = t.name AND g.is_paid = $pagado)";
        $comprado = "(SELECT COALESCE(SUM(i.quantity * i.cost), 0) FROM purchases p JOIN purchase_items i ON i.purchase_id = p.id WHERE p.vendor = t.name AND p.status = 'recibida')";
        return [
            'proveedores' => [
                'tabla' => 'vendors', 'nombre' => 'proveedor', 'desde' => 'vendors t', 'autor' => true, 'borrar' => 'fila',
                'select' => "t.id, t.name AS nombre, t.category AS rubro, t.contact AS contacto, t.phone AS telefono, t.email AS correo, t.address AS direccion, t.note AS nota, t.is_active AS activo, t.created_at AS fecha,
                    {$gastado(1)} + $comprado AS pagado, {$gastado(0)} AS debe",
                'estado' => "IF(t.is_active, 'activo', 'inactivo')", 'buscar' => ['t.name', 't.contact', 't.phone', 't.email'], 'filtros' => ['rubro' => 't.category'],
                'orden' => ['nombre' => 't.name', 'pagado' => 'pagado', 'debe' => 'debe'],
                'campos' => ['nombre' => ['name', 'texto', true, 160], 'rubro' => ['category', 'lista', true, ['prendas', ...self::RUBROS]], 'contacto' => ['contact', 'texto', false, 120], 'telefono' => ['phone', 'texto', false, 30],
                    'correo' => ['email', 'correo', false], 'direccion' => ['address', 'texto', false, 255], 'nota' => ['note', 'largo', false], 'activo' => ['is_active', 'si', false]],
            ],
            'documentos' => [
                'tabla' => 'documents', 'nombre' => 'documento', 'desde' => 'documents t', 'autor' => true, 'borrar' => 'fila',
                'select' => 't.id, t.title AS titulo, t.type AS tipo, t.number AS numero, t.holder AS titular, t.issued_on AS emitido, t.due_on AS vence, DATEDIFF(t.due_on, CURDATE()) AS dias, t.link AS enlace, t.note AS nota, t.user_name AS persona, t.created_at AS fecha',
                'estado' => "CASE WHEN t.due_on IS NULL THEN 'sin_vencimiento' WHEN t.due_on < CURDATE() THEN 'vencido' WHEN t.due_on <= CURDATE() + INTERVAL 30 DAY THEN 'por_vencer' ELSE 'vigente' END",
                'buscar' => ['t.title', 't.number', 't.holder'], 'filtros' => ['tipo' => 't.type'], 'fecha' => 't.due_on', 'orden' => ['vence' => "COALESCE(t.due_on, '9999-12-31')", 'titulo' => 't.title', 'fecha' => 't.created_at'],
                'campos' => ['titulo' => ['title', 'texto', true, 160], 'tipo' => ['type', 'lista', true, self::TIPOS_DOCUMENTO], 'numero' => ['number', 'texto', false, 80], 'titular' => ['holder', 'texto', false, 160],
                    'emitido' => ['issued_on', 'fecha', false], 'vence' => ['due_on', 'fecha', false], 'enlace' => ['link', 'enlace', false], 'nota' => ['note', 'largo', false]],
            ],
            'incidencias' => [
                'tabla' => 'incidents', 'nombre' => 'incidencia', 'desde' => 'incidents t LEFT JOIN users u ON u.id = t.assignee_id', 'autor' => true, 'borrar' => 'fila',
                'select' => 't.id, t.title AS titulo, t.type AS tipo, t.priority AS prioridad, t.detail AS detalle, t.assignee_id AS responsable_id, ' . self::NOMBRE . ' AS responsable, t.solution AS solucion, t.cost AS costo,
                    t.solved_at AS resuelta_en, t.user_name AS persona, t.created_at AS fecha',
                'estado' => 't.status', 'buscar' => ['t.title', 't.detail', 'u.first_name', 'u.last_name'], 'filtros' => ['tipo' => 't.type', 'prioridad' => 't.priority', 'responsable' => 't.assignee_id'], 'fecha' => 't.created_at',
                'orden' => ['fecha' => 't.created_at', 'titulo' => 't.title', 'prioridad' => "FIELD(t.priority, 'baja', 'media', 'alta')"],
                'campos' => ['titulo' => ['title', 'texto', true, 160], 'tipo' => ['type', 'lista', true, self::TIPOS_INCIDENCIA], 'prioridad' => ['priority', 'lista', true, ['alta', 'media', 'baja']],
                    'responsable_id' => ['assignee_id', 'entero', false], 'detalle' => ['detail', 'largo', true]],
            ],
            'reuniones' => [
                'tabla' => 'meetings', 'nombre' => 'reunión', 'desde' => 'meetings t', 'autor' => true, 'borrar' => 'fila',
                'select' => 't.id, t.title AS titulo, t.held_on AS dia, t.held_at AS hora, t.place AS lugar, t.topics AS temas, t.minutes AS acta, t.cancel_reason AS motivo, t.user_name AS persona, t.created_at AS fecha,
                    (SELECT COUNT(*) FROM meeting_attendees a WHERE a.meeting_id = t.id) AS asistentes, (SELECT COUNT(*) FROM tasks x WHERE x.meeting_id = t.id) AS acuerdos',
                'estado' => 't.status', 'buscar' => ['t.title', 't.place', 't.topics'], 'filtros' => [], 'fecha' => 't.held_on', 'orden' => ['dia' => 't.held_on', 'titulo' => 't.title'],
                'campos' => ['titulo' => ['title', 'texto', true, 160], 'dia' => ['held_on', 'fecha', true], 'hora' => ['held_at', 'hora', true], 'lugar' => ['place', 'texto', false, 160], 'temas' => ['topics', 'largo', false]],
            ],
        ][$clave] ?? null;
    }

    private function relacionOrganizacion(string $recurso, int $id): ?array {
        return match ($recurso) {
            'proveedores' => [
                'gastos' => $this->filas("SELECT id, concept AS concepto, amount AS importe, due_on AS dia, IF(is_paid, 'pagado', IF(due_on < CURDATE(), 'vencido', 'por_pagar')) AS estado FROM expenses WHERE vendor = (SELECT name FROM vendors WHERE id = ?) ORDER BY due_on DESC LIMIT 30", [$id]),
                'compras' => $this->filas("SELECT p.id, CONCAT('C-', p.id) AS numero, p.status AS estado, DATE(p.created_at) AS dia, (SELECT COALESCE(SUM(i.quantity * i.cost), 0) FROM purchase_items i WHERE i.purchase_id = p.id) AS total FROM purchases p WHERE p.vendor = (SELECT name FROM vendors WHERE id = ?) ORDER BY p.id DESC LIMIT 20", [$id]),
                'documentos' => $this->filas('SELECT id, title AS titulo, due_on AS vence FROM documents WHERE holder = (SELECT name FROM vendors WHERE id = ?) ORDER BY due_on DESC LIMIT 20', [$id]),
            ],
            'reuniones' => [
                'equipo' => $this->filas('SELECT u.id, ' . self::NOMBRE . " AS nombre, (SELECT COUNT(*) FROM meeting_attendees a WHERE a.meeting_id = ? AND a.user_id = u.id) AS presente FROM users u WHERE u.role <> 'customer' AND u.is_active = 1 ORDER BY u.first_name", [$id]),
                'acuerdos' => $this->filas('SELECT x.id, x.title AS titulo, x.status AS estado, x.due_on AS vence, ' . self::NOMBRE . ' AS responsable FROM tasks x LEFT JOIN users u ON u.id = x.assignee_id WHERE x.meeting_id = ? ORDER BY x.id', [$id]),
            ],
            'equipo' => [
                'bloqueada' => $this->fallosDe((string)$this->valor('SELECT email FROM users WHERE id = ?', [$id])) >= self::INTENTOS,
                'tareas' => $this->filas("SELECT id, title AS titulo, status AS estado, due_on AS vence FROM tasks WHERE assignee_id = ? ORDER BY status = 'hecha', COALESCE(due_on, '9999-12-31') LIMIT 12", [$id]),
                'actividad' => $this->filas("SELECT action AS accion, detail AS detalle, created_at AS fecha FROM audit_log WHERE user_id = ? AND action <> 'ingreso' ORDER BY id DESC LIMIT 15", [$id]),
            ],
            default => null,
        };
    }

    private function accionOrganizacion(string $clave, int $id, array $fila): ?string {
        return match ($clave) {
            'documentos/renovar' => $this->renovar($id, $fila),
            'incidencias/estado' => $this->moverIncidencia($id, $fila),
            // El seguimiento queda en el historial de la ficha.
            'incidencias/comentar' => $this->pedir(['comentario' => ['v', 'texto', true, 480]], 'Escribe el seguimiento')['v'],
            'reuniones/asistencia' => $this->pasarLista($id, $fila), 'reuniones/acuerdo' => $this->sumarAcuerdo($id, $fila),
            'reuniones/cerrar' => $this->cerrarReunion($id, $fila), 'reuniones/cancelar' => $this->suspenderReunion($id, $fila),
            'clientes/nota' => $this->anotarCliente($id), 'equipo/desbloquear' => $fila['correo'],
            default => null,
        };
    }

    private function delEquipo($id): bool {
        return (bool)$this->valor("SELECT id FROM users WHERE id = ? AND role <> 'customer' AND is_active = 1", [$id]);
    }

    private function reglasOperacion(string $recurso, array $c, ?int $id): array {
        $e = [];
        if ($recurso === 'caja' && $this->cajaAbierta()) $this->error('Ya hay una caja abierta: ciérrala antes de abrir otra', 409);
        if ($recurso === 'movimientos') {
            if (isset($c['amount']) && round($c['amount'], 2) <= 0) $e['importe'] = 'Escribe un importe mayor que 0';
            if (isset($c['entry_on'])) {
                if ($c['entry_on'] > date('Y-m-d')) $e['dia'] = 'No puede ser una fecha futura';
                elseif ($this->mesCerrado($c['entry_on'])) $e['dia'] = 'Ese mes ya está cerrado';
            }
        }
        if ($recurso === 'proveedores' && isset($c['name']) && $this->valor('SELECT id FROM vendors WHERE name = ? AND id <> ?', [$c['name'], $id ?? 0])) $e['nombre'] = 'Ya hay un proveedor con ese nombre';
        if ($recurso === 'documentos') {
            $previo = $id ? $this->una('SELECT issued_on, due_on FROM documents WHERE id = ?', [$id]) : [];
            ['issued_on' => $emitido, 'due_on' => $vence] = $c + $previo + ['issued_on' => null, 'due_on' => null];
            if ($emitido && $vence && $vence < $emitido) $e['vence'] = 'Tiene que ser posterior a la emisión';
        }
        if ($recurso === 'incidencias' && !empty($c['assignee_id']) && !$this->delEquipo($c['assignee_id'])) $e['responsable_id'] = 'Elige a alguien del equipo';
        return $e;
    }

    /** Lo que ya terminó no se edita ni se elimina. */
    private function protegerOperacion(string $recurso, array $fila): void {
        if ($recurso === 'reuniones') $this->exigirProgramada($fila);
        if ($recurso === 'compras') $this->exigirBorrador($fila);
    }

    /** Gastos, compras y documentos guardan el nombre del proveedor: si cambia, lo siguen. */
    private function renombrarProveedor(string $recurso, ?array $previo, array $columnas): void {
        if ($recurso !== 'proveedores' || !$previo || ($columnas['name'] ?? $previo['nombre']) === $previo['nombre']) return;
        foreach ([['expenses', 'vendor'], ['purchases', 'vendor'], ['documents', 'holder']] as [$tabla, $columna]) $this->ejecutar("UPDATE $tabla SET $columna = ? WHERE $columna = ?", [$columnas['name'], $previo['nombre']]);
    }

    private function renovar(int $id, array $fila): string {
        $c = $this->pedir(['vence' => ['vence', 'fecha', true], 'numero' => ['numero', 'texto', false, 80]], propios: ['vence' => fn($c) => $c['vence'] <= ($fila['vence'] ?? date('Y-m-d')) ? 'Tiene que ser posterior al vencimiento actual' : null]);
        $this->ejecutar('UPDATE documents SET due_on = ?, issued_on = CURDATE(), number = COALESCE(?, number) WHERE id = ?', [$c['vence'], $c['numero'] ?? null, $id]);
        return 'Vencía el ' . ($fila['vence'] ?? 'sin fecha') . ", ahora el {$c['vence']}";
    }

    private function moverIncidencia(int $id, array $fila): string {
        $nuevo = $this->dato('estado');
        if (!in_array($nuevo, $fila['pasos'], true)) $this->error('Ese cambio de estado no corresponde', 409);
        $cierra = in_array($nuevo, ['resuelta', 'descartada'], true);
        $c = $cierra ? $this->pedir(['solucion' => ['solucion', 'largo', true], 'costo' => ['costo', 'decimal', false]], 'Cuenta cómo se resolvió') : [];
        $costo = round((float)($c['costo'] ?? 0), 2);
        $this->ejecutar('UPDATE incidents SET status = ?, solution = COALESCE(?, solution), cost = IF(?, ?, cost), solved_at = IF(?, NOW(), NULL) WHERE id = ?', [$nuevo, $c['solucion'] ?? null, (int)$cierra, $costo, (int)$cierra, $id]);
        if ($costo > 0 && !empty($this->cuerpo['cargar'])) {
            $this->ejecutar("INSERT INTO expenses (concept, category, amount, due_on, is_paid, user_name) VALUES (?, 'otros', ?, ?, 1, ?)", [mb_substr("Incidencia: {$fila['titulo']}", 0, 160), $costo, date('Y-m-d'), $this->yo['nombre']]);
        }
        return "{$fila['estado']} > $nuevo";
    }

    private function exigirProgramada(array $fila): void {
        if ($fila['estado'] !== 'programada') $this->error('Esa reunión ya terminó: no se puede cambiar', 409);
    }

    private function pasarLista(int $id, array $fila): string {
        $this->exigirProgramada($fila);
        $pedidos = is_array($this->cuerpo['presentes'] ?? null) ? array_map('intval', $this->cuerpo['presentes']) : [];
        $this->ejecutar('DELETE FROM meeting_attendees WHERE meeting_id = ?', [$id]);
        $nombres = [];
        foreach ($this->filas('SELECT u.id, ' . self::NOMBRE . " AS nombre FROM users u WHERE u.role <> 'customer' ORDER BY u.first_name") as $u) {
            if (!in_array((int)$u['id'], $pedidos, true)) continue;
            $this->ejecutar('INSERT INTO meeting_attendees (meeting_id, user_id) VALUES (?, ?)', [$id, $u['id']]);
            $nombres[] = $u['nombre'];
        }
        return implode(', ', $nombres) ?: 'Nadie';
    }

    private function sumarAcuerdo(int $id, array $fila): string {
        $this->exigirProgramada($fila);
        $c = $this->pedir(['titulo' => ['titulo', 'texto', true, 160], 'responsable_id' => ['quien', 'entero', false], 'vence' => ['vence', 'fecha', false]],
            propios: ['responsable_id' => fn($c) => !empty($c['quien']) && !$this->delEquipo($c['quien']) ? 'Elige a alguien del equipo' : null]);
        $this->ejecutar('INSERT INTO tasks (title, detail, due_on, assignee_id, meeting_id, user_name) VALUES (?, ?, ?, ?, ?, ?)',
            [$c['titulo'], "Acuerdo de la reunión «{$fila['titulo']}»", $c['vence'] ?? null, $c['quien'] ?? null, $id, $this->yo['nombre']]);
        return $c['titulo'];
    }

    private function cerrarReunion(int $id, array $fila): string {
        $this->exigirProgramada($fila);
        if (!$fila['asistentes']) $this->error('Marca quiénes asistieron antes de cerrar', 409);
        $this->ejecutar("UPDATE meetings SET minutes = ?, status = 'realizada' WHERE id = ?", [$this->pedir(['acta' => ['acta', 'largo', true]], 'Escribe el acta')['acta'], $id]);
        return 'programada > realizada';
    }

    private function suspenderReunion(int $id, array $fila): string {
        $this->exigirProgramada($fila);
        $motivo = $this->pedir(['motivo' => ['motivo', 'texto', true, 250]], 'Indica por qué se suspende')['motivo'];
        $this->ejecutar("UPDATE meetings SET cancel_reason = ?, status = 'suspendida' WHERE id = ?", [$motivo, $id]);
        return "programada > suspendida. $motivo";
    }

    private function anotarCliente(int $id): string {
        $c = $this->pedir(['nota_interna' => ['nota', 'largo', false], 'etiqueta' => ['etiqueta', 'lista', false, ['preferente', 'mayorista', 'atencion']]]);
        $this->ejecutar('INSERT INTO customer_notes (user_id, note, tag) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE note = VALUES(note), tag = VALUES(tag)', [$id, $c['nota'] ?? null, $c['etiqueta'] ?? null]);
        return mb_substr($c['nota'] ?? '', 0, 200);
    }
}
