/** Pide lo que cada paso necesita. Devuelve el cuerpo para el servidor, o null si la persona cancela. */
export async function prepararPaso(estado, confirmar) {
  if (estado === 'cancelled') {
    const motivo = await confirmar({ titulo: 'Anular el pedido', texto: 'Las prendas vuelven al inventario. Este paso no se puede deshacer.', motivo: 'Motivo', boton: 'Anular', peligro: true });
    return motivo === null ? null : { estado, motivo };
  }
  if (estado === 'shipped') {
    const seguimiento = await confirmar({ titulo: 'Marcar como enviado', motivo: 'Código de seguimiento', opcional: true, boton: 'Marcar enviado' });
    return seguimiento === null ? null : { estado, seguimiento };
  }
  return { estado };
}
