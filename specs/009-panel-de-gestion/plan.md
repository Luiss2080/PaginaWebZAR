# Plan — Spec 009 (Panel de gestión)

- **Base:** `scripts/migracion_panel.php`, aditiva e idempotente: roles, movimientos, devoluciones, zonas, cupones, anuncios, auditoría y ajustes.
- **API:** `app/controllers/panel/` define cada módulo como datos y comparte lectura, escritura, acciones e informes. La compra vive en `app/controllers/api/ApiPedidos.php`.
- **Panel:** `frontend/src/panel/`, con carga diferida en `/panel/*`.
- **Tienda:** zonas, cupones, reseñas, devoluciones, contacto, boletín y anuncios consumen la misma API.
- **Demostración:** `scripts/datos_demostracion.php`, reversible con `--quitar`.
