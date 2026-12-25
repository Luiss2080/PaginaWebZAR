# Spec 009 — Panel de gestión

## Contexto y objetivo
ZAR vende, pero nadie puede administrar lo que vende. Esta iteración añade un panel completo, con la
estructura del sistema Primero de Junio (menú lateral en tarjetas, barra superior con buscador, módulos con
encabezado, filtros, resumen, pestañas, tabla, ficha y formulario) y conecta la tienda con él.

## Requisitos funcionales (EARS)
- RF-102: SI quien entra a `/panel` no tiene rol de gestión, ENTONCES EL SISTEMA pide ingresar y no entrega datos.
- RF-103: EL PANEL ofrece los módulos Pedidos, Devoluciones, Zonas de envío, Prendas, Inventario, Categorías,
  Marcas, Clientes, Reseñas, Mensajes, Suscriptores, Cupones, Anuncios, Informes, Equipo, Auditoría y Ajustes.
- RF-104: CADA módulo permite buscar, filtrar, ordenar, paginar y exportar; muestra el resumen por estado.
- RF-105: CUANDO se pulsa Ctrl+K, EL SISTEMA abre un buscador de módulos.
- RF-106: EL inicio del panel muestra ventas por día, reparto, pendientes y actividad del periodo elegido.
- RF-107: CUANDO un pedido cambia de estado, EL SISTEMA solo acepta pasos válidos; al anular pide el motivo y
  devuelve las existencias.
- RF-108: CADA alta, cambio, baja o acción queda en la auditoría con autor y fecha.
- RF-109: El rol «encargado» no accede a Equipo, Auditoría ni Ajustes.
- RF-110: CUANDO se confirma una compra, EL SISTEMA descuenta existencias y rechaza lo que no alcanza.
- RF-111: CUANDO el comprador aplica un cupón válido, EL SERVIDOR calcula el descuento.
- RF-112: El comprador puede opinar sobre una prenda; la opinión se publica cuando el equipo la aprueba.
- RF-113: El comprador puede pedir una devolución de un pedido entregado y seguir su estado.
- RF-114: El formulario de contacto y la suscripción se guardan y aparecen en el panel.
- RF-115: Los anuncios activos se muestran en la cabecera de la tienda.

## No funcionales
- Sin dependencias nuevas; consultas preparadas; escrituras con cabecera propia; archivos de menos de 300 líneas;
  migración aditiva e idempotente; `prefers-reduced-motion` respetado.

## Fuera de alcance
- Cobros reales, correo saliente y subida de archivos (las fotos se indican por dirección).
