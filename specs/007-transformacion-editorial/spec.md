# Spec 007 — Transformación editorial de la tienda

## Contexto y objetivo
La SPA funciona, pero la portada son cuatro bloques de plantilla, las páginas de ayuda son tres párrafos y la marca visible es la de una empresa real. Esta iteración convierte la tienda en una web completa, con marca propia (**ZAR**) y secciones que ayudan a elegir, sin salir de la constitución (blanco, negro, gris, una serif y una sans, sin dependencias nuevas).

**Idea:** las letras del nombre son las puertas de la tienda. Z, A, R y el punto final son ventanas con fotografía hacia Mujer, Hombre, Niños y Accesorios.

## Requisitos funcionales (EARS)
- RF-81: EL SISTEMA muestra la marca ZAR en toda la interfaz; no usa la de una empresa real como identidad.
- RF-82: EL SISTEMA muestra en la portada título, descripción, dos acciones y tres garantías junto a la fotografía principal.
- RF-83: CUANDO el usuario pulsa una letra del nombre, EL SISTEMA abre la categoría que representa.
- RF-84: CUANDO el usuario combina prenda superior, inferior y complemento, EL SISTEMA muestra el total y permite añadir el conjunto al carrito con sus tallas.
- RF-85: CUANDO el usuario introduce sus medidas, EL SISTEMA recomienda una talla o avisa de que están fuera de tabla.
- RF-86: MIENTRAS el carrito no llega al envío gratis, EL SISTEMA indica cuánto falta.
- RF-87: EL SISTEMA ofrece un lookbook por capítulos cuyas prendas enlazan al catálogo real.
- RF-88: CUANDO hay filtros activos, EL SISTEMA los muestra como etiquetas que se quitan de una en una; en móvil los filtros se abren en un panel.
- RF-89: CUANDO se confirma un pedido sin API, EL SISTEMA lo guarda en el navegador y lo muestra en Mis pedidos, sin afirmar que envió un correo.
- RF-90: EL SISTEMA no confirma suscripciones ni mensajes que no se envían.
- RF-91: Las páginas de ayuda incluyen una herramienta útil: costo de envío, plazo de devolución y buscador de talla.

## Requisitos no funcionales
- Sin dependencias nuevas; catálogo solo desde `servicios/api.js`; lógica pura y probada en `utils/`.
- Animaciones cortas y respetando `prefers-reduced-motion`.
- Usable a 375 px sin desplazamiento horizontal.

## Fuera de alcance
- Pasarela de pago, correo real, panel de administración y cambios en la API PHP.
