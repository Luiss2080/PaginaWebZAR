// Medidas del cuerpo en centímetros. Cada fila es el máximo que admite la talla.
export const TABLAS = {
  mujer: {
    medidas: ['pecho', 'cintura', 'cadera'],
    filas: [
      { talla: 'XS', europea: '34', pecho: 82, cintura: 63, cadera: 90 },
      { talla: 'S', europea: '36', pecho: 86, cintura: 67, cadera: 94 },
      { talla: 'M', europea: '38', pecho: 91, cintura: 72, cadera: 99 },
      { talla: 'L', europea: '40-42', pecho: 98, cintura: 79, cadera: 106 },
      { talla: 'XL', europea: '44', pecho: 105, cintura: 86, cadera: 113 },
    ],
  },
  hombre: {
    medidas: ['pecho', 'cintura'],
    filas: [
      { talla: 'S', europea: '46', pecho: 94, cintura: 80 },
      { talla: 'M', europea: '48-50', pecho: 101, cintura: 87 },
      { talla: 'L', europea: '52', pecho: 107, cintura: 94 },
      { talla: 'XL', europea: '54', pecho: 114, cintura: 102 },
      { talla: 'XXL', europea: '56-58', pecho: 122, cintura: 111 },
    ],
  },
  ninos: {
    medidas: ['estatura'],
    filas: [
      { talla: '2-3', europea: '98', estatura: 98 },
      { talla: '4-5', europea: '110', estatura: 110 },
      { talla: '6-7', europea: '122', estatura: 122 },
      { talla: '8-9', europea: '134', estatura: 134 },
      { talla: '10-11', europea: '146', estatura: 146 },
    ],
  },
};

const MINIMO_CREIBLE = 30;

/**
 * Recomienda la talla menor en la que caben todas las medidas indicadas.
 * Devuelve { estado: 'incompleto' | 'fuera' | 'ok', talla?, holgada? }.
 */
export function recomendarTalla(tipo, medidas) {
  const tabla = TABLAS[tipo];
  if (!tabla) return { estado: 'incompleto' };

  const indicadas = tabla.medidas
    .map((clave) => [clave, Number(medidas[clave])])
    .filter(([, valor]) => valor > 0);
  if (indicadas.length < tabla.medidas.length) return { estado: 'incompleto' };
  if (indicadas.some(([, valor]) => valor < MINIMO_CREIBLE)) return { estado: 'fuera' };

  const indices = indicadas.map(([clave, valor]) =>
    tabla.filas.findIndex((fila) => valor <= fila[clave]),
  );
  if (indices.includes(-1)) return { estado: 'fuera' };

  const mayor = Math.max(...indices);
  return {
    estado: 'ok',
    talla: tabla.filas[mayor].talla,
    europea: tabla.filas[mayor].europea,
    // Alguna medida pedía una talla menor: la prenda quedará suelta en esa zona.
    holgada: indicadas.filter((_, i) => indices[i] < mayor).map(([clave]) => clave),
  };
}
