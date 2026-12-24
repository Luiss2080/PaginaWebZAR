import { totalLook, zonaDe } from './look.js';
import { normalizar } from './texto.js';

const ABRIGO = /abrigo|cazadora|americana|jersey|sudadera|impermeable|poncho/;
const LIGERA = /camis|blusa|falda|vestido/;

/** Cuántas piezas de cada tipo hacen falta: se repite la parte de abajo antes que la de arriba. */
export function cantidades(dias) {
  return {
    superior: Math.min(5, Math.max(2, Math.ceil(dias * 0.7))),
    inferior: Math.min(3, Math.max(1, Math.ceil(dias / 3))),
    abrigo: 1,
    complemento: dias > 3 ? 2 : 1,
  };
}

/** Propuesta de equipaje: { piezas, conjuntos, total }. Solo usa prendas que existen. */
export function prepararMaleta(productos, { dias, clima, para }) {
  const pide = cantidades(dias);
  const nombre = (p) => normalizar(p.nombre);
  const suyas = productos.filter((p) => p.categoria === para);
  // En clima frío van delante las prendas de abrigo; en cálido, las ligeras.
  const peso = (p) => ((clima === 'calor' ? LIGERA : ABRIGO).test(nombre(p)) ? 0 : 1);
  const ordenadas = (lista) => [...lista].sort((a, b) => peso(a) - peso(b) || a.precio - b.precio);

  const superiores = suyas.filter((p) => zonaDe(p) === 'superior');
  const deAbrigo = superiores.filter((p) => /abrigo|cazadora|americana|impermeable/.test(nombre(p)));
  const abrigo = ordenadas(deAbrigo).slice(0, pide.abrigo);
  const arriba = ordenadas(superiores.filter((p) => !deAbrigo.includes(p))).slice(0, pide.superior);
  const abajo = ordenadas(suyas.filter((p) => zonaDe(p) === 'inferior')).slice(0, pide.inferior);
  const enteras = ordenadas(suyas.filter((p) => zonaDe(p) === 'entera')).slice(0, dias > 4 || !abajo.length ? 2 : 1);
  const bolsos = productos.filter((p) => p.categoria === 'accesorios' && /mochila|bolso|cartera/.test(nombre(p)));
  const complementos = [...bolsos].sort((a, b) => a.precio - b.precio).slice(0, pide.complemento);

  const piezas = [...arriba, ...abajo, ...enteras, ...abrigo, ...complementos];
  return { piezas, conjuntos: arriba.length * abajo.length + enteras.length, total: totalLook(piezas) };
}
