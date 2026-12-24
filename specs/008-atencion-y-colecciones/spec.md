# Spec 008 — Atención y colecciones

## Contexto y objetivo
La tienda se recorre bien, pero no hay a quién preguntar ni otra forma de comprar que el catálogo. Esta iteración añade un asistente, un widget de WhatsApp y páginas que ayudan a decidir, con neutros cálidos (blanco, tinta, marfil, arena) y más movimiento.

## Requisitos funcionales (EARS)
- RF-92: EL SISTEMA muestra en toda página un asistente y un botón de WhatsApp.
- RF-93: CUANDO el usuario escribe una consulta, EL ASISTENTE responde con prendas leídas de `servicios/api.js` y con las condiciones reales de la tienda.
- RF-94: SI el asistente no entiende, ENTONCES lo dice y ofrece temas y WhatsApp.
- RF-95: CUANDO el usuario elige un tema en WhatsApp, EL SISTEMA prepara un mensaje editable que envía el propio usuario.
- RF-96: `/novedades` muestra solo prendas marcadas como novedad; `/colecciones` agrupa el catálogo por color, tejido o uso y cada colección tiene su dirección.
- RF-97: CUANDO el usuario indica días, clima y para quién, `/maleta` propone prendas, dice cuántos conjuntos salen y permite añadirlas al carrito.
- RF-98: CUANDO el usuario elige tejido y problema, `/cuidados` explica qué hacer.
- RF-99: `/cuenta` reúne datos, talla guardada, pedidos y favoritos del usuario con sesión.
- RF-100: `/nosotros` presenta la marca sin cifras ni hechos inventados.
- RF-101: EL SISTEMA anima cambios de página, menús, carrito y titulares; con `prefers-reduced-motion` no hay desplazamientos.

## Requisitos no funcionales
- Sin dependencias nuevas; la lógica del asistente, las colecciones y la maleta es pura y tiene tests.

## Fuera de alcance
- Modelos de lenguaje externos, envío automático de mensajes y cambios en la API PHP.
