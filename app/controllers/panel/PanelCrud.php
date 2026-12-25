<?php
/** Lectura y escritura genérica de los módulos definidos en PanelRecursos. */
trait PanelCrud {

    private function condiciones(array $d, bool $conEstado): array {
        $partes = [$d['siempre'] ?? '1 = 1'];
        $valores = [];
        $q = trim((string)($_GET['q'] ?? ''));
        foreach (array_filter(preg_split('/\s+/', $q)) as $palabra) {
            $partes[] = '(' . implode(' OR ', array_map(fn($c) => "$c LIKE ?", $d['buscar'])) . ')';
            foreach ($d['buscar'] as $_) $valores[] = '%' . addcslashes($palabra, '%_\\') . '%';
        }
        foreach ($d['filtros'] as $clave => $expresion) {
            if (($_GET[$clave] ?? '') !== '') { $partes[] = "$expresion = ?"; $valores[] = $_GET[$clave]; }
        }
        if (isset($d['fecha'])) {
            foreach (['desde' => '>= ?', 'hasta' => '< ? + INTERVAL 1 DAY'] as $clave => $signo) {
                if (preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($_GET[$clave] ?? ''))) { $partes[] = "{$d['fecha']} $signo"; $valores[] = $_GET[$clave]; }
            }
        }
        if ($conEstado && ($_GET['estado'] ?? '') !== '') { $partes[] = "({$d['estado']}) = ?"; $valores[] = $_GET['estado']; }
        return [implode(' AND ', $partes), $valores];
    }

    private function listar(array $d): array {
        [$donde, $valores] = $this->condiciones($d, true);
        $orden = $d['orden'][$_GET['orden'] ?? ''] ?? reset($d['orden']);
        $sentido = ($_GET['sentido'] ?? 'desc') === 'asc' ? 'ASC' : 'DESC';
        $porPagina = max(5, min(500, (int)($_GET['filas'] ?? 10)));
        $total = (int)$this->valor("SELECT COUNT(*) FROM {$d['desde']} WHERE $donde", $valores);
        $paginas = max(1, (int)ceil($total / $porPagina));
        $pagina = max(1, min($paginas, (int)($_GET['pagina'] ?? 1)));
        $salto = ($pagina - 1) * $porPagina;
        $filas = $this->filas("SELECT {$d['select']}, {$d['estado']} AS estado FROM {$d['desde']} WHERE $donde
            ORDER BY $orden $sentido, t.id DESC LIMIT $porPagina OFFSET $salto", $valores);
        $filas = array_map(fn($f) => $this->conPasos($d['tabla'], $f), $filas);

        [$dondeTodos, $valoresTodos] = $this->condiciones($d, false);
        $resumen = ['total' => 0];
        foreach ($this->filas("SELECT {$d['estado']} AS estado, COUNT(*) AS n FROM {$d['desde']} WHERE $dondeTodos GROUP BY 1", $valoresTodos) as $grupo) {
            $resumen[$grupo['estado']] = (int)$grupo['n'];
            $resumen['total'] += (int)$grupo['n'];
        }
        $salida = compact('filas', 'total', 'pagina', 'paginas', 'resumen');
        if (isset($d['sumar'])) $salida['importes'] = (object)array_map('floatval', array_column($this->filas("SELECT {$d['estado']} AS estado, SUM({$d['sumar']}) AS total FROM {$d['desde']} WHERE $dondeTodos GROUP BY 1", $valoresTodos), 'total', 'estado'));
        return $salida;
    }

    private function registro(array $d, int $id): array {
        $donde = $d['siempre'] ?? '1 = 1';
        $fila = $this->una("SELECT {$d['select']}, {$d['estado']} AS estado FROM {$d['desde']} WHERE t.id = ? AND $donde", [$id])
            ?? $this->error('Ese registro ya no existe', 404);
        return $this->conPasos($d['tabla'], $fila);
    }

    /** Las etapas a las que puede pasar: el tablero las usa y no decide por su cuenta. */
    private function conPasos(?string $tabla, array $fila): array {
        return match ($tabla) {
            'orders' => $fila + ['pasos' => self::PASOS_PEDIDO[$fila['estado']] ?? []],
            'tasks' => $fila + ['pasos' => array_values(array_diff(self::ESTADOS_TAREA, [$fila['estado']]))],
            'incidents' => $fila + ['pasos' => self::PASOS_INCIDENCIA[$fila['estado']]],
            'purchases' => $fila + ['pasos' => self::PASOS_COMPRA[$fila['estado']]],
            default => $fila,
        };
    }

    private function detalle(string $recurso, array $d, int $id): array {
        return [
            'registro' => $this->registro($d, $id),
            'relacionados' => $this->relacionados($recurso, $id),
            'historial' => $this->filas('SELECT user_name AS persona, action AS accion, detail AS detalle, created_at AS fecha FROM audit_log
                WHERE entity = ? AND entity_id = ? ORDER BY id DESC LIMIT 30', [$recurso, $id]),
        ];
    }

    private function guardar(string $recurso, array $d, ?int $id): never {
        if (empty($d['campos'])) $this->error('Este módulo no se edita', 405);
        if ($id === null && !empty($d['sin_alta'])) $this->error('Las cuentas de cliente se crean desde la tienda', 405);
        if ($id !== null && !empty($d['sin_edicion'])) $this->error('Este registro no se puede modificar', 405);
        $previo = $id === null ? null : $this->registro($d, $id);
        if ($previo) { $this->protegerMes($recurso, $previo); $this->protegerOperacion($recurso, $previo); }

        [$columnas, $errores] = $this->validar($d['campos'], $id === null);
        $errores += $this->reglasPropias($recurso, $columnas, $id) + $this->reglasGestion($recurso, $columnas) + $this->reglasOperacion($recurso, $columnas, $id);
        if ($errores) $this->error('Revisa los campos marcados', 422, $errores);
        if (!empty($d['slug']) && $id === null) $columnas['slug'] = $this->slugLibre($d['tabla'], $columnas['name']);
        if ($recurso === 'equipo' && ($this->cuerpo['clave'] ?? '') !== '') $columnas['password'] = password_hash($this->cuerpo['clave'], PASSWORD_DEFAULT);

        if (!empty($d['autor']) && $id === null) $columnas['user_name'] = $this->yo['nombre'];

        $this->db->beginTransaction();
        if ($columnas) {
            $nombres = array_keys($columnas);
            if ($id === null) {
                $this->ejecutar("INSERT INTO {$d['tabla']} (" . implode(', ', $nombres) . ') VALUES (' . implode(', ', array_fill(0, count($nombres), '?')) . ')', array_values($columnas));
                $nuevo = (int)$this->db->lastInsertId();
            } else {
                $this->ejecutar("UPDATE {$d['tabla']} SET " . implode(', ', array_map(fn($c) => "$c = ?", $nombres)) . ' WHERE id = ?', [...array_values($columnas), $id]);
            }
        }
        $final = $id ?? $nuevo;
        if ($recurso === 'prendas') $this->completarPrenda($final, $id === null);
        $this->renombrarProveedor($recurso, $previo, $columnas);
        $fila = $this->registro($d, $final);
        $rotulo = $fila['nombre'] ?? $fila['concepto'] ?? $fila['titulo'] ?? $fila['codigo'] ?? $fila['correo'] ?? $fila['prenda'] ?? $fila['texto'] ?? $fila['numero'] ?? "#$final";
        $this->auditar($id === null ? 'crear' : 'editar', $recurso, $final, (string)$rotulo);
        $this->db->commit();
        $this->responder(['registro' => $fila], $id === null ? 201 : 200);
    }

    private function validar(array $campos, bool $alta): array {
        $columnas = $errores = [];
        foreach ($campos as $clave => $regla) {
            [$columna, $tipo, $obligatorio] = $regla;
            $extra = $regla[3] ?? null;
            if (!array_key_exists($clave, $this->cuerpo)) {
                if ($alta && $obligatorio) $errores[$clave] = 'Este dato es obligatorio';
                continue;
            }
            $v = $this->dato($clave, null);
            if ($tipo === 'si') { $columnas[$columna] = $v ? 1 : 0; continue; }
            if ($v === null || $v === '') {
                if ($obligatorio) $errores[$clave] = 'Este dato es obligatorio';
                else $columnas[$columna] = in_array($columna, ['value', 'min_amount'], true) ? 0 : (in_array($columna, ['last_name'], true) ? '' : null);
                continue;
            }
            $fallo = match ($tipo) {
                'texto', 'codigo' => mb_strlen((string)$v) > $extra ? "Máximo $extra caracteres" : ($tipo === 'codigo' && !preg_match('/^[A-Za-z0-9-]{3,}$/', (string)$v) ? 'Usa letras, números y guiones; mínimo 3' : null),
                'largo' => mb_strlen((string)$v) > 4000 ? 'Máximo 4000 caracteres' : null,
                'correo' => filter_var($v, FILTER_VALIDATE_EMAIL) ? null : 'El correo no es válido',
                'decimal' => is_numeric($v) && $v >= 0 && $v < 1000000 ? null : 'Escribe un importe de 0 o más',
                'entero' => ctype_digit((string)$v) ? null : 'Escribe un número entero',
                'fecha' => preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)$v) && strtotime((string)$v) ? null : 'La fecha no es válida',
                'hora' => preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', (string)$v) ? null : 'Escribe la hora como 18:30',
                'enlace' => preg_match('#^https://\S+$#', (string)$v) && strlen((string)$v) <= 1000 ? null : 'Usa una dirección que empiece por https://',
                'color' => preg_match('/^#[0-9a-fA-F]{6}$/', (string)$v) ? null : 'Usa un color como #1a1a1a',
                'ruta' => preg_match('#^/(?!/)#', (string)$v) ? null : 'Usa una dirección de la tienda, como /novedades',
                'lista' => in_array($v, $extra, true) ? null : 'Elige una opción de la lista',
                'ref' => $this->valor("SELECT id FROM $extra WHERE id = ?", [$v]) ? null : 'Elige una opción de la lista',
                default => null,
            };
            if ($fallo) $errores[$clave] = $fallo;
            else $columnas[$columna] = match ($tipo) { 'codigo' => strtoupper((string)$v), 'correo' => strtolower((string)$v), default => $v };
        }
        return [$columnas, $errores];
    }

    private function slugLibre(string $tabla, string $nombre): string {
        $plano = strtr(mb_strtolower($nombre), ['á' => 'a', 'é' => 'e', 'í' => 'i', 'ó' => 'o', 'ú' => 'u', 'ü' => 'u', 'ñ' => 'n']);
        $base = trim(preg_replace('/[^a-z0-9]+/', '-', $plano), '-') ?: 'registro';
        for ($n = 1, $slug = $base; $this->valor("SELECT id FROM $tabla WHERE slug = ?", [$slug]); $n++) $slug = "$base-" . ($n + 1);
        return $slug;
    }

    private function eliminar(string $recurso, array $d, int $id): never {
        $modo = $d['borrar'] ?? null;
        if ($modo === null) $this->error('Este registro no se elimina', 405);
        $fila = $this->registro($d, $id);
        $this->protegerMes($recurso, $fila);
        $this->protegerOperacion($recurso, $fila);
        $uso = ['categorias' => 'category_id', 'marcas' => 'brand_id'][$recurso] ?? null;
        if ($uso && $this->valor("SELECT COUNT(*) FROM products WHERE $uso = ?", [$id])) $this->error('Tiene prendas asociadas: cámbialas antes de eliminar', 409);
        if ($modo === 'ocultar') $this->ejecutar("UPDATE {$d['tabla']} SET is_active = 0 WHERE id = ?", [$id]);
        else $this->ejecutar("DELETE FROM {$d['tabla']} WHERE id = ?", [$id]);
        if ($recurso === 'inventario') $this->sumarStock((int)$fila['prenda_id']);
        $rotulo = $fila['nombre'] ?? $fila['concepto'] ?? $fila['titulo'] ?? $fila['codigo'] ?? $fila['correo'] ?? $fila['texto'] ?? $fila['prenda'] ?? '';
        $this->auditar($modo === 'ocultar' ? 'ocultar' : 'eliminar', $recurso, $id, (string)$rotulo);
        $this->responder(['ok' => true]);
    }
}
