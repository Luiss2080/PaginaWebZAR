# Plan 008 — Atención y colecciones

| Área | Archivos | RF |
|---|---|---|
| Paleta | `src/index.css` (tinta, gris, arena, vino) | RF-101 |
| Asistente | `utils/asistente.js`, `datos/asistente.js`, `componentes/atencion/*` | RF-92..RF-94 |
| WhatsApp | `utils/whatsapp.js`, `componentes/atencion/VentanaWhatsapp.jsx` | RF-92, RF-95 |
| Novedades y colecciones | `paginas/{Novedades,Colecciones,Coleccion}.jsx`, `datos/colecciones.js` | RF-96 |
| Maleta | `paginas/Maleta.jsx`, `utils/maleta.js` | RF-97 |
| Cuidados | `paginas/Cuidados.jsx`, `datos/cuidados.js` | RF-98 |
| Cuenta y nosotros | `paginas/{Cuenta,Nosotros}.jsx` | RF-99, RF-100 |
| Movimiento | `Layout.jsx`, `DrawerCarrito.jsx`, `MenuMovil.jsx`, `Header.jsx` | RF-101 |

Cualquier pantalla abre la atención con `abrirWhatsapp(mensaje)` o `abrirAsistente()`, que lanzan un evento; así no depende de sus componentes. El número está solo en `utils/whatsapp.js`.
