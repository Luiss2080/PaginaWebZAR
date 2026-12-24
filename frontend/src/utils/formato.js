export function formatearPrecio(valor) {
  if (valor === null || valor === undefined || Number.isNaN(Number(valor))) return '';
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
  }).format(Number(valor));
}

export function calcularDescuento(precio, precioAnterior) {
  if (!precioAnterior || precioAnterior <= precio) return 0;
  return Math.round((1 - precio / precioAnterior) * 100);
}

export function formatearFecha(valor) {
  if (!valor) return '';
  const fecha = new Date(String(valor).replace(' ', 'T'));
  if (Number.isNaN(fecha.getTime())) return String(valor);
  return new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: 'long', year: 'numeric' }).format(
    fecha,
  );
}

export const COSTO_ENVIO = 3.95;
export const MINIMO_ENVIO_GRATIS = 30;

export function calcularEnvio(subtotal) {
  return subtotal >= MINIMO_ENVIO_GRATIS ? 0 : COSTO_ENVIO;
}

export function faltaParaEnvioGratis(subtotal) {
  const centimos = Math.round(MINIMO_ENVIO_GRATIS * 100) - Math.round(subtotal * 100);
  return Math.max(0, centimos) / 100;
}

const DIA = 24 * 60 * 60 * 1000;

/** Días que quedan para devolver. Negativo si el plazo ya venció; null si la fecha no sirve. */
export function diasParaDevolver(fechaEntrega, plazo, hoy = new Date()) {
  const [anio, mes, dia] = String(fechaEntrega).split('-').map(Number);
  if (!anio || !mes || !dia) return null;
  const entrega = Date.UTC(anio, mes - 1, dia);
  const actual = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  if (entrega > actual) return null;
  return plazo - Math.round((actual - entrega) / DIA);
}
