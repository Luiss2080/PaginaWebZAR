import { formatearPrecio } from '../utils/formato.js';

export const dinero = formatearPrecio;
/** Lo escrito a mano como importe: admite coma o punto y hasta dos decimales. */
export const aImporte = (texto) => (/^\d+([.,]\d{1,2})?$/.test(texto.trim()) ? Number(texto.trim().replace(',', '.')) : null);
export const numero = (valor) => new Intl.NumberFormat('es-ES').format(Number(valor) || 0);

function aFecha(valor) {
  const fecha = new Date(String(valor).replace(' ', 'T') + (String(valor).length === 10 ? 'T00:00' : ''));
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

export function fecha(valor, opciones = { day: '2-digit', month: 'short', year: 'numeric' }) {
  const leida = valor ? aFecha(valor) : null;
  return leida ? new Intl.DateTimeFormat('es-ES', opciones).format(leida) : 'Sin fecha';
}

export const fechaHora = (valor) =>
  fecha(valor, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export function hace(valor, ahora = new Date()) {
  const leida = valor ? aFecha(valor) : null;
  if (!leida) return '';
  const minutos = Math.round((ahora - leida) / 60000);
  if (minutos < 1) return 'ahora';
  if (minutos < 60) return `hace ${minutos} min`;
  if (minutos < 1440) return `hace ${Math.floor(minutos / 60)} h`;
  const dias = Math.floor(minutos / 1440);
  return dias < 30 ? `hace ${dias} ${dias === 1 ? 'día' : 'días'}` : fecha(valor);
}

export const iniciales = (nombre) =>
  String(nombre || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((parte) => parte[0].toUpperCase()).join('');

/** Día local en AAAA-MM-DD, desplazado `dias` hacia atrás. */
export function dia(dias = 0, desde = new Date()) {
  const f = new Date(desde.getFullYear(), desde.getMonth(), desde.getDate() - dias);
  return [f.getFullYear(), String(f.getMonth() + 1).padStart(2, '0'), String(f.getDate()).padStart(2, '0')].join('-');
}

/** Variación en % respecto del periodo anterior; null si no hay con qué comparar. */
export const variacion = (actual, anterior) =>
  Number(anterior) > 0 ? Math.round(((actual - anterior) / anterior) * 100) : null;

/** Tope redondo por encima del máximo, para que el eje se lea sin decimales raros. */
export function tope(maximo) {
  if (maximo <= 0) return 4;
  const base = 10 ** Math.floor(Math.log10(maximo));
  return [1, 2, 4, 5, 8, 10].map((n) => n * base).find((n) => n >= maximo);
}

/** CSV para hojas de cálculo en español. Neutraliza celdas que Excel leería como fórmula. */
export function aCsv(filas, columnas) {
  const celda = (valor) => {
    let texto = valor === null || valor === undefined ? '' : String(valor);
    if (/^[=+\-@\t]/.test(texto) && !/^-?\d+([.,]\d+)?$/.test(texto)) texto = `'${texto}`;
    return /[";\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
  };
  return [columnas.map((c) => celda(c.titulo)).join(';'), ...filas.map((fila) => columnas.map((c) => celda(fila[c.clave])).join(';'))].join('\r\n');
}

export function descargar(nombre, texto) {
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(new Blob([`\ufeff${texto}`], { type: 'text/csv;charset=utf-8' }));
  enlace.download = nombre;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
}
