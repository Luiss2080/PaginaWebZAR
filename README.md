<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de PaginaWebZAR" />
  <h1>PaginaWebZAR</h1>
  <p><b>Tienda de moda online: SPA en React con estética editorial y una API JSON opcional sobre un backend PHP + MySQL.</b></p>
  <img src="https://img.shields.io/badge/estado-demo%20funcional-orange?style=for-the-badge" alt="Estado: demo funcional" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind 4" />
  <img src="https://img.shields.io/badge/PHP-MVC%20legado-777BB4?style=for-the-badge&logo=php&logoColor=white" alt="PHP MVC" />
  <img src="https://img.shields.io/badge/tests%20unitarios-68%20OK-brightgreen?style=for-the-badge" alt="68 tests unitarios" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

**PaginaWebZAR** es una tienda de moda de demostración. La interfaz activa es una SPA (`frontend/`) que funciona sola con un catálogo local de respaldo, o conectada a una API JSON escrita en PHP sobre MySQL (`multishop_db`) que persiste carrito, favoritos, sesión y pedidos. En la raíz sigue además una app **PHP MVC heredada** (plantilla Bootstrap "MultiShop") que se conserva como backend.
**No es** una tienda en producción: no hay pasarela de pago ni afiliación con ninguna marca real (la interfaz usa la marca propia **ZAR**; los datos de contacto son de ejemplo).

## 🎬 Vista rápida

Capturas reales de la SPA con el catálogo local, 1280×800:

| Inicio | Catálogo con filtros | Detalle de producto | Lookbook |
|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/inicio.png" alt="Página de inicio de la tienda con banner y categorías" width="300" /> | <img src="docs/screenshots/catalogo.png" alt="Catálogo con filtros por categoría, prenda y talla" width="300" /> | <img src="docs/screenshots/producto.png" alt="Ficha de detalle de un producto" width="300" /> | <img src="docs/screenshots/lookbook.png" alt="Lookbook con tres días de ropa" width="300" /> |

### 📱 Más capturas

En estas capturas, a 1366×820 y 390×844, las fotos remotas del catálogo se sustituyeron por una ilustración neutra de percha. Los datos del cliente son ficticios. Pulsa una imagen para verla en grande.

<table>
  <tr>
    <td align="center" valign="top" width="100%"><a href="docs/screenshots/catalogo-filtrado.png"><img src="docs/screenshots/catalogo-filtrado.png" width="100%" alt="Catálogo filtrado por Mujer y ordenado por precio, con cinco productos" /></a><br /><sub>Categoría Mujer ordenada de menor a mayor precio</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/carrito-lateral.png"><img src="docs/screenshots/carrito-lateral.png" width="100%" alt="Panel lateral del carrito con dos prendas y subtotal" /></a><br /><sub>Carrito lateral con cantidades y subtotal</sub></td>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/favoritos.png"><img src="docs/screenshots/favoritos.png" width="100%" alt="Página de favoritos con tres prendas" /></a><br /><sub>Favoritos guardados</sub></td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/busqueda.png"><img src="docs/screenshots/busqueda.png" width="100%" alt="Panel de búsqueda con el resultado Camisa de popelín" /></a><br /><sub>Búsqueda en vivo</sub></td>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/checkout.png"><img src="docs/screenshots/checkout.png" width="100%" alt="Formulario de envío con datos ficticios y resumen del pedido" /></a><br /><sub>Checkout con pago simulado</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td align="center" valign="top" width="74%"><a href="docs/screenshots/pedido-confirmado.png"><img src="docs/screenshots/pedido-confirmado.png" width="100%" alt="Mensaje de pedido confirmado con un número DEMO" /></a><br /><sub>Confirmación en modo local, con número <code>DEMO-…</code></sub></td>
    <td align="center" valign="top" width="26%"><a href="docs/screenshots/movil.png"><img src="docs/screenshots/movil.png" width="100%" alt="Ficha de producto en pantalla de móvil" /></a><br /><sub>Ficha de producto en el móvil</sub></td>
  </tr>
</table>

## ✨ Características

| Característica | Detalle |
|:---|:---|
| Catálogo con filtros | Filtra por categoría, marca, talla, color y rango de precio, y ordena por novedad o precio (`filtrarProductos` en `frontend/src/servicios/api.js`). La búsqueda ignora tildes. |
| Arma tu conjunto | Tres piezas que se cambian con flechas, se eligen por talla y se añaden juntas al carrito (`utils/look.js`). |
| Buscador de talla | Pecho, cintura y cadera dan la talla y su equivalencia europea (`utils/tallas.js`). |
| Ayuda con cálculo | Coste de envío y fecha límite de devolución calculados al momento (`secciones/ayuda/`). |
| Lookbook | Tres capítulos con prendas del catálogo que se pueden comprar (`paginas/Lookbook.jsx`). |
| Carrito, favoritos y búsqueda | Contextos con `useReducer` (`CarritoProveedor`, `FavoritosProveedor`, `BusquedaProveedor`), drawer de carrito y panel de búsqueda. |
| Cuenta de usuario | Login y registro (`CuentaProveedor`); con la API activa la contraseña se guarda con `password_hash`. |
| Checkout e historial | Páginas `Checkout` y `Pedidos`; con API activa crea `orders` + `order_items`; sin ella el pedido se guarda en el navegador. |
| Panel de gestión | En `/panel`: inicio con gráficas, 27 módulos (pedidos, apartados, caja, compras, inventario, clientes, libro, reuniones, incidencias, documentos, auditoría…), informes exportables, buscador con Ctrl+K y roles de administración y encargado (`frontend/src/panel/`, `app/controllers/panel/`). |
| Compra conectada | Zonas de envío, cupones y existencias calculados por el servidor; seguimiento, devoluciones, reseñas, boletín y anuncios que llegan al panel. |
| Doble modo de datos | Sin `frontend/.env` usa el catálogo local; con `VITE_API_BASE` consume `/api/...` y, si falla o viene vacío, cae al respaldo local y avisa (`estaUsandoRespaldo`). |
| API JSON en PHP | `productos`, `categorias`, `marcas`, `buscar`, `carrito`, `favoritos`, `cuenta`, `pedidos` (`app/controllers/ApiControlador.php`), con consultas preparadas. |
| Accesibilidad | Gestión de foco en overlays y menús (`utils/enfoque.js`, `servicios/accesibilidad.js`). |
| Desarrollo con SDD | Constitución (`docs/constitution.md`) y 11 specs en `specs/`, de la tienda inicial al panel de gestión. |
| App PHP heredada | MVC propio (`app/core/App.php` enruta a `Inicio/Productos/Carrito/Pago/Usuario/Paginas`) sobre la plantilla Bootstrap + Owl Carousel de `public/`. |

## 🏗️ Arquitectura

```mermaid
flowchart LR
    subgraph SPA["frontend/ (React 19 + Vite 8)"]
        P["paginas/ y secciones/"] --> C["contextos/ (Context + useReducer)"]
        C --> A["servicios/api.js"]
        A -. sin VITE_API_BASE .-> L["datos/catalogo.js (respaldo local)"]
    end
    A -- "/api/... (proxy de Vite → :8080)" --> API["app/controllers/ApiControlador.php"]
    subgraph PHP["Backend PHP (raíz)"]
        API --> DB[("MySQL multishop_db")]
        APP["app/core/App.php (MVC heredado)"] --> DB
    end
```

<details>
<summary>Estructura de carpetas</summary>

```text
frontend/            SPA (src/componentes, contextos, datos, paginas, secciones, servicios, utils)
app/                 Backend PHP: core/, controllers/ (incluye ApiControlador), models/, views/
config/              app.php y database.php (credenciales locales)
database/            schema.sql, multishop_db.sql y migrations/002_catalogo_dinamico.sql
scripts/             migraciones, datos_demostracion.php, pruebas_api.mjs, pruebas_panel.mjs, limpiar_pruebas.php
specs/               Especificaciones SDD 001 a 011
docs/                constitution.md, assets/, screenshots/
public/              Assets de la plantilla heredada (Bootstrap, Owl Carousel)
```

</details>

## 🚀 Inicio rápido

| Requisito | Para qué |
|:---|:---|
| Node.js (probado con v24) y npm | SPA |
| PHP 8 con `pdo_mysql` y MySQL/MariaDB | Solo si quieres la API y la persistencia |

**Solo la SPA (sin backend):**

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173, catálogo local de respaldo
```

<details>
<summary>Con la API PHP y MySQL (persistencia real)</summary>

1. Crea la base `multishop_db` e impórtala desde `database/multishop_db.sql`. La BD real usa columnas distintas de `database/schema.sql`; la API consulta el esquema real.
2. Ajusta `config/database.php` (por defecto host `localhost`, usuario `root`, contraseña vacía).
3. Ejecuta la migración idempotente: `php scripts/migracion_catalogo.php` (crea marcas, variantes, imágenes y un usuario demo).
4. Prepara el panel: `php scripts/migracion_panel.php` (tablas y cuentas `admin@zar.test` y `encargado@zar.test`; la clave está en el propio script) y luego `php scripts/migracion_gestion.php` (gastos, tareas, permisos y mostrador) y `php scripts/migracion_operacion.php` (caja, apartados, libro, compras, proveedores, documentos, incidencias y reuniones). Opcional: `php scripts/datos_demostracion.php` carga ventas de ejemplo y `--quitar` las borra.
5. Arranca el backend en la raíz: `php -S localhost:8080 index.php`.
6. Copia `frontend/.env.example` a `frontend/.env` (`VITE_API_BASE=` vacío activa el proxy de Vite a `:8080`) y ejecuta `npm run dev`.

</details>

## 🧪 Pruebas

```bash
cd frontend
npm test            # node --test: 71 tests unitarios
npm run lint        # oxlint
npm run build       # build de producción (verificado)
npm run test:api    # integración de la API PHP: 19 pruebas, requieren PHP + MySQL
node ../scripts/pruebas_panel.mjs   # integración del panel: 43 pruebas, sin ninguna caja abierta
```

- Las 71 pruebas unitarias cubren reductores del carrito/favoritos, catálogo, capa `api.js`, foco, formato, conjuntos, tallas y plazos.
- `npm run test:api` (`scripts/pruebas_api.mjs`) arranca el servidor PHP, recorre catálogo, carrito, favoritos, login y pedidos, y limpia sus datos.
- No hay CI configurado (no existe `.github/workflows`).

## 🔒 Seguridad

- Contraseñas con `password_hash` / `password_verify`; consultas con parámetros preparados en la API.
- **Aviso:** `config/database.php` trae credenciales de desarrollo (`root` sin contraseña). Cámbialas fuera de un entorno local.
- El panel exige una cabecera propia en cada escritura, limita los intentos de ingreso y registra cada cambio en la auditoría. La API pública de la tienda no tiene protección CSRF.

## 🚧 Lo que todavía no existe

- La confirmación dice «Te hemos enviado un correo», pero la app **no envía ningún correo**.
- En modo local el pedido no se guarda: «Mis pedidos» sigue vacío después de confirmar.
- Pasarela de pagos real: el checkout solo registra el pedido.
- Correo saliente y subida de archivos: las fotos se indican por dirección.
- Autenticación, perfil y recuperación de contraseña en la app PHP heredada (la sesión real vive en la API JSON usada por la SPA).
- Documentación anterior que afirmaba controladores `HomeController`/`CheckoutController`, rutas `/auth/*`, reseñas, reportes, correos, Discord o wiki: **no existen en el código** y se retiraron.
- Sin CI, sin pruebas E2E y sin despliegue documentado.
- Dos copias de librerías en `public/lib` y `public/libs`.

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Para errores o ideas, abre un [issue](../../issues/new). Para cambios de código, haz un fork, crea una rama y envía un pull request explicando qué cambia y cómo lo probaste.

## 📄 Licencia

`LICENSE.txt` es la licencia **CC BY 4.0 de la plantilla HTML de HTML Codex** en la que se basa la app PHP heredada (exige conservar la atribución). No hay licencia propia del resto del código: todos los derechos reservados por defecto. El README anterior decía "MIT", lo cual no es correcto.

<div align="center"><sub>Hecho por Luiss2080 · React, Vite y PHP</sub></div>
