export const ESTADOS_PEDIDO = { pending: 'Pendiente', processing: 'En preparación', shipped: 'Enviado', delivered: 'Entregado', cancelled: 'Anulado' };
export const ESTADOS_DEVOLUCION = {
  requested: 'Devolución solicitada', approved: 'Devolución aprobada', received: 'Devolución recibida', refunded: 'Importe reembolsado', rejected: 'Devolución rechazada',
};
export const MOTIVOS_DEVOLUCION = ['No me queda bien', 'No es lo que esperaba', 'Llegó con un defecto', 'Recibí otra prenda', 'Cambié de opinión'];
export const PASOS = ['pending', 'processing', 'shipped', 'delivered'];

/** Cuántos pasos lleva hechos el pedido; 0 si se anuló. */
export const pasosHechos = (estado) => PASOS.indexOf(estado) + 1;

/** Reparto de las notas de 5 a 1, con su porcentaje. */
export function repartoNotas(resenas) {
  return [5, 4, 3, 2, 1].map((nota) => {
    const cantidad = resenas.filter((resena) => resena.nota === nota).length;
    return { nota, cantidad, parte: resenas.length ? Math.round((cantidad / resenas.length) * 100) : 0 };
  });
}

/** Unidades de una talla y un color. null: no se conoce (sin conexión). */
export function unidades(existencias, talla, color) {
  if (!existencias) return null;
  return existencias.find((v) => v.talla === talla && v.color === color)?.stock ?? 0;
}
