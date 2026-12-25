<?php
require_once __DIR__ . '/PanelBase.php';
require_once __DIR__ . '/PanelRecursos.php';
require_once __DIR__ . '/PanelCrud.php';
require_once __DIR__ . '/PanelAcciones.php';
require_once __DIR__ . '/PanelInformes.php';
require_once __DIR__ . '/PanelGestion.php';
require_once __DIR__ . '/PanelPermisos.php';
require_once __DIR__ . '/PanelNegocio.php';
require_once __DIR__ . '/PanelMostrador.php';
require_once __DIR__ . '/PanelCaja.php';
require_once __DIR__ . '/PanelDinero.php';
require_once __DIR__ . '/PanelOrganizacion.php';

/**
 * Entrada del panel: /api/panel/...
 *   GET  sesion · resumen · contadores · opciones · ajustes · informes/{clave} · agenda · balance · permisos · mostrador
 *   POST ingresar · salir · perfil · ajustes · balance · permisos · mostrador
 *   GET  {modulo} · {modulo}/{id}     POST {modulo} · {modulo}/{id} · {modulo}/{id}/{accion}
 */
class PanelApi extends PanelBase {
    use PanelCrud, PanelAcciones, PanelInformes, PanelGestion, PanelPermisos, PanelNegocio, PanelMostrador, PanelCaja, PanelDinero, PanelOrganizacion;

    private const SOLO_ADMIN = ['equipo', 'auditoria', 'ajustes', 'balance', 'permisos'];
    private const INTENTOS = 8;

    public function atender(array $ruta): never {
        [$recurso, $id, $accion] = array_pad($ruta, 3, null);
        $escribe = ($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST';
        // Una página ajena no puede añadir esta cabecera sin permiso del navegador.
        if ($escribe && ($_SERVER['HTTP_X_PANEL'] ?? '') !== '1') $this->error('Petición no válida', 403);

        try {
            $this->cargarSesion();
            if ($recurso === 'ingresar' && $escribe) $this->ingresar();
            if ($this->yo === null) $this->error('Ingresa con una cuenta del equipo', 401);
            if (in_array($recurso, self::SOLO_ADMIN, true) && $this->yo['rol'] !== 'admin') {
                $this->error('Tu rol no tiene acceso a esta sección', 403);
            }
            $this->exigirPermiso((string)$recurso, $escribe);
            $this->despachar((string)$recurso, $id, $accion, $escribe);
        } catch (PDOException $fallo) {
            error_log('Panel: ' . $fallo->getMessage());
            if ($this->db->inTransaction()) $this->db->rollBack();
            if ($fallo->getCode() === '23000') $this->error('Ya existe un registro igual o está en uso', 409);
            $this->error('No se pudo completar la operación', 500);
        }
    }

    private function despachar(string $recurso, ?string $id, ?string $accion, bool $escribe): never {
        switch ($recurso) {
            case 'sesion': $this->responder($this->yo);
            case 'salir': unset($_SESSION['usuario_id'], $_SESSION['usuario']); $this->responder(['ok' => true]);
            case 'perfil': $escribe ? $this->guardarPerfil() : $this->responder($this->miPerfil());
            case 'resumen': $this->responder($this->resumen());
            case 'contadores': $this->responder($this->contadores());
            case 'opciones': $this->responder($this->opciones());
            case 'ajustes': $escribe ? $this->guardarAjustes() : $this->responder($this->ajustes());
            case 'agenda': $this->responder($this->agenda());
            case 'balance': $escribe ? $this->cambiarCierre() : $this->responder($this->balance($_GET['anio'] ?? null));
            case 'permisos': $escribe ? $this->guardarPermisos() : $this->responder($this->permisos());
            case 'mostrador': $escribe ? $this->vender() : $this->responder($this->mostrador());
            case 'informes': $this->responder($this->informe((string)$id));
        }
        $definicion = self::definicion($recurso) ?? $this->error('Sección no encontrada', 404);
        if ($id !== null && !ctype_digit($id)) $this->error('Identificador no válido', 404);
        if (!$escribe) $this->responder($id === null ? $this->listar($definicion) : $this->detalle($recurso, $definicion, (int)$id));
        if ($accion === null) $this->guardar($recurso, $definicion, $id === null ? null : (int)$id);
        if ($accion === 'eliminar') $this->eliminar($recurso, $definicion, (int)$id);
        $this->accionar($recurso, (int)$id, $accion);
    }

    private static function definicion(string $recurso): ?array {
        return self::gestion($recurso) ?? self::modulosCaja($recurso) ?? self::modulosDinero($recurso) ?? self::modulosOrganizacion($recurso) ?? PanelRecursos::de($recurso);
    }

    private function cargarSesion(): void {
        $id = $_SESSION['usuario_id'] ?? null;
        if ($id === null) return;
        $fila = $this->una("SELECT id, email AS correo, TRIM(CONCAT(first_name, ' ', last_name)) AS nombre, role AS rol
            FROM users WHERE id = ? AND is_active = 1 AND role <> 'customer'", [(int)$id]);
        if ($fila) $fila += ['cargo' => $fila['rol'] === 'admin' ? 'Administración' : 'Encargado'] + $this->limites($fila['rol']);
        $this->yo = $fila;
    }

    /** Intentos fallidos que todavía cuentan: los del último cuarto de hora, desde el último desbloqueo. */
    private function fallosDe(string $correo): int {
        return (int)$this->valor("SELECT COUNT(*) FROM audit_log WHERE action = 'ingreso_fallido' AND detail = ? AND created_at > NOW() - INTERVAL 15 MINUTE
            AND id > (SELECT COALESCE(MAX(b.id), 0) FROM audit_log b WHERE b.action = 'desbloquear' AND b.detail = ?)", [$correo, $correo]);
    }

    private function ingresar(): never {
        $correo = strtolower((string)$this->dato('correo'));
        if ($this->fallosDe($correo) >= self::INTENTOS) $this->error('Demasiados intentos. Prueba de nuevo en 15 minutos', 429);

        $fila = $this->una("SELECT id, password, email, first_name, last_name FROM users
            WHERE email = ? AND is_active = 1 AND role <> 'customer'", [$correo]);
        if (!$fila || !password_verify((string)($this->cuerpo['clave'] ?? ''), $fila['password'])) {
            $this->auditar('ingreso_fallido', 'equipo', null, $correo);
            $this->error('El correo o la contraseña no coinciden', 401);
        }
        $anterior = session_id();
        session_regenerate_id(true);
        $this->ejecutar('UPDATE cart_items SET session_id = ? WHERE session_id = ?', [session_id(), $anterior]);
        $_SESSION['usuario_id'] = (int)$fila['id'];
        $_SESSION['usuario'] = ['nombre' => trim($fila['first_name'] . ' ' . $fila['last_name']), 'email' => $fila['email'], 'equipo' => true];
        $this->ejecutar('UPDATE users SET last_login_at = NOW() WHERE id = ?', [$fila['id']]);
        $this->cargarSesion();
        $this->auditar('ingreso', 'equipo', (int)$fila['id']);
        $this->responder($this->yo);
    }
}
