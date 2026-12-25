<?php
/** Datos de la tienda que gestiona el panel: ajustes, anuncios, reseñas, contacto y suscripción. */
trait ApiTienda {

    /** Todas las rutas /api/panel/... pasan por aquí. */
    public function panel(...$ruta) {
        require_once APP_PATH . 'controllers/panel/PanelApi.php';
        (new PanelApi(Database::connect(), $this->cuerpo()))->atender($ruta);
    }

    /** GET /api/tienda */
    public function tienda() {
        $ajustes = array_column($this->consultar('SELECT name, value FROM settings'), 'value', 'name');
        $this->json([
            'horario' => $ajustes['tienda_horario'] ?? null,
            'diasDevolucion' => (int)($ajustes['dias_devolucion'] ?? 30),
            'zonas' => $this->zonas(),
            'anuncios' => array_map(fn($a) => ['id' => (int)$a['id'], 'texto' => $a['text'], 'enlace' => $a['link']], $this->consultar(
                'SELECT id, text, link FROM announcements WHERE is_active = 1 AND (starts_at IS NULL OR starts_at <= CURDATE())
                 AND (ends_at IS NULL OR ends_at >= CURDATE()) ORDER BY id DESC LIMIT 5')),
        ]);
    }

    /** GET /api/existencias/{producto}: unidades por talla y color. */
    public function existencias($id = null) {
        $this->json(array_map(fn($v) => ['talla' => $v['size'], 'color' => $v['color_name'], 'stock' => (int)$v['stock']],
            $this->consultar('SELECT size, color_name, stock FROM product_variants WHERE product_id = ?', [(int)$id])));
    }

    /** GET /api/resenas/{producto} · POST /api/resenas/{producto} */
    public function resenas($id = null) {
        $id = (int)$id;
        if (!$this->productoActivo($id)) $this->error('Producto inexistente', 404);
        $usuario = $this->usuarioId();
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
            if ($usuario === null) $this->error('Inicia sesión para opinar', 401);
            $nota = (int)$this->entrada('nota', 0);
            $texto = mb_substr(trim((string)$this->entrada('texto', '')), 0, 1500);
            if ($nota < 1 || $nota > 5) $this->error('Elige una puntuación de 1 a 5');
            if (mb_strlen($texto) < 10) $this->error('Cuenta un poco más: mínimo 10 caracteres');
            $this->ejecutar("INSERT INTO reviews (product_id, user_id, author, rating, title, body) VALUES (?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE rating = VALUES(rating), title = VALUES(title), body = VALUES(body), status = 'pending', reply = NULL",
                [$id, $usuario, $_SESSION['usuario']['nombre'], $nota, $this->texto($this->entrada('titulo', '')) ?: null, $texto]);
        }
        $filas = $this->consultar("SELECT id, author, rating, title, body, reply, created_at FROM reviews WHERE product_id = ? AND status = 'approved' ORDER BY id DESC LIMIT 100", [$id]);
        $mia = $usuario === null ? null : $this->uno('SELECT rating, title, body, status FROM reviews WHERE product_id = ? AND user_id = ?', [$id, $usuario]);
        $this->json([
            'total' => count($filas),
            'media' => $filas ? round(array_sum(array_column($filas, 'rating')) / count($filas), 1) : null,
            'resenas' => array_map(fn($r) => ['id' => (int)$r['id'], 'autor' => $r['author'], 'nota' => (int)$r['rating'], 'titulo' => $r['title'],
                'texto' => $r['body'], 'respuesta' => $r['reply'], 'fecha' => $r['created_at']], $filas),
            'mia' => $mia ? ['nota' => (int)$mia['rating'], 'titulo' => $mia['title'] ?? '', 'texto' => $mia['body'], 'estado' => $mia['status']] : null,
        ]);
    }

    /** POST /api/contacto { nombre, email, asunto, mensaje } */
    public function contacto() {
        if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') $this->error('Método no permitido', 405);
        $nombre = $this->texto($this->entrada('nombre', ''));
        $email = $this->correoValido();
        $mensaje = mb_substr(trim((string)$this->entrada('mensaje', '')), 0, 3000);
        if ($nombre === '' || mb_strlen($mensaje) < 10) $this->error('Completa tu nombre y el mensaje');
        $recientes = $this->uno('SELECT COUNT(*) AS n FROM contact_messages WHERE email = ? AND created_at > NOW() - INTERVAL 1 HOUR', [$email]);
        if ((int)($recientes['n'] ?? 0) >= 5) $this->error('Ya recibimos varios mensajes tuyos. Te responderemos pronto', 429);
        $asunto = mb_substr(trim((string)$this->entrada('asunto', '')), 0, 150) ?: 'Consulta';
        $this->ejecutar('INSERT INTO contact_messages (name, email, subject, body) VALUES (?, ?, ?, ?)', [$nombre, $email, $asunto, $mensaje]);
        $this->json(['ok' => true]);
    }

    /** POST /api/suscribir { email } */
    public function suscribir() {
        if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') $this->error('Método no permitido', 405);
        $this->ejecutar('INSERT INTO subscribers (email) VALUES (?) ON DUPLICATE KEY UPDATE is_active = 1', [$this->correoValido()]);
        $this->json(['ok' => true]);
    }

    private function correoValido() {
        $email = strtolower(trim((string)$this->entrada('email', '')));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 255) $this->error('Revisa el correo');
        return $email;
    }
}
