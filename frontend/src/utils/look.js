// Zona del cuerpo que cubre cada prenda. Se deduce del nombre porque la API no envía
// ese dato y el armador de conjuntos debe funcionar igual con las dos fuentes.
const REGLAS = [
  ['entera', /vestido|mono|conjunto|pijama|traje/],
  ['inferior', /pantal|falda|vaqueros?$|jeans|bermuda|leggings/],
  ['superior', /camis|jersey|sudadera|americana|blazer|cazadora|chaqueta|abrigo|poncho|gabardina|impermeable|blusa/],
];

const normalizar = (texto) =>
  String(texto ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export function zonaDe(producto) {
  if (producto.categoria === 'accesorios') return 'complemento';
  const nombre = normalizar(producto.nombre);
  return REGLAS.find(([, regla]) => regla.test(nombre))?.[0] ?? 'complemento';
}

export function piezasParaLook(productos, categoria) {
  const delGenero = productos.filter((producto) => producto.categoria === categoria);
  return {
    superior: delGenero.filter((producto) => zonaDe(producto) === 'superior'),
    inferior: delGenero.filter((producto) => zonaDe(producto) === 'inferior'),
    complemento: productos.filter((producto) => zonaDe(producto) === 'complemento'),
  };
}

export function totalLook(piezas) {
  const centimos = piezas
    .filter(Boolean)
    .reduce((suma, pieza) => suma + Math.round(pieza.precio * 100), 0);
  return centimos / 100;
}

export const siguienteIndice = (actual, paso, total) =>
  total === 0 ? 0 : (((actual + paso) % total) + total) % total;
