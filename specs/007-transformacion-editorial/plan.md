# Plan 007 — Transformación editorial

| Área | Archivos | RF |
|---|---|---|
| Marca y datos de tienda | `datos/tienda.js`, `index.html`, `favicon.svg` | RF-81 |
| Tokens y tipografía | `index.css` (Bodoni Moda + Jost) | RF-82 |
| Reglas puras | `utils/look.js`, `utils/tallas.js`, `utils/formato.js`, `utils/pedidosLocales.js` | RF-84..RF-86, RF-89 |
| Portada | `secciones/inicio/*` | RF-82..RF-84 |
| Lookbook | `paginas/Lookbook.jsx`, `datos/lookbook.js` | RF-87 |
| Catálogo y ficha | `paginas/Catalogo.jsx`, `paginas/DetalleProducto.jsx`, `componentes/catalogo/*` | RF-85, RF-88 |
| Ayuda | `paginas/Estatica.jsx`, `secciones/ayuda/*` | RF-85, RF-90, RF-91 |

La zona de cada prenda (superior, inferior, entera, complemento) se deduce del nombre, para que funcione igual con el catálogo local y con la API, que no tiene ese dato.
