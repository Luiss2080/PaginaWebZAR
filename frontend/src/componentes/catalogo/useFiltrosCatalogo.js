import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { nombreZona } from '../../datos/zonas';

const lista = (valor) => (valor || '').split(',').filter(Boolean);

/** Los filtros viven en la dirección: se pueden compartir y volver atrás. */
export function useFiltrosCatalogo(nombreMarca) {
  const [parametros, setParametros] = useSearchParams();

  const filtros = useMemo(
    () => ({
      q: parametros.get('q') || '',
      categoria: parametros.get('categoria') || '',
      zona: parametros.get('zona') || '',
      marcas: lista(parametros.get('marca')),
      tallas: lista(parametros.get('talla')),
      colores: lista(parametros.get('color')),
      precioMin: parametros.get('min') || '',
      precioMax: parametros.get('max') || '',
      orden: parametros.get('orden') || 'novedad',
    }),
    [parametros],
  );

  const actualizar = (clave, valor) => {
    const siguientes = new URLSearchParams(parametros);
    if (valor) siguientes.set(clave, valor);
    else siguientes.delete(clave);
    setParametros(siguientes, { replace: true, preventScrollReset: true });
  };

  const alternarLista = (clave, valor) => {
    const actuales = lista(parametros.get(clave));
    const siguientes = actuales.includes(valor)
      ? actuales.filter((item) => item !== valor)
      : [...actuales, valor];
    actualizar(clave, siguientes.join(','));
  };

  // Limpiar conserva la categoría: es donde está la persona, no un filtro que puso.
  const limpiar = () =>
    setParametros(filtros.categoria ? { categoria: filtros.categoria } : {}, { replace: true });

  const simple = (clave, texto) => ({ clave, texto, quitar: () => actualizar(clave, '') });
  const varios = (clave, valores, nombrar = (valor) => valor) =>
    valores.map((valor) => ({
      clave: `${clave}-${valor}`,
      texto: nombrar(valor),
      quitar: () => alternarLista(clave, valor),
    }));

  const etiquetas = [
    ...(filtros.q ? [simple('q', `“${filtros.q}”`)] : []),
    ...(filtros.zona ? [simple('zona', nombreZona(filtros.zona))] : []),
    ...varios('talla', filtros.tallas, (talla) => `Talla ${talla}`),
    ...varios('color', filtros.colores),
    ...varios('marca', filtros.marcas, nombreMarca),
    ...(filtros.precioMin ? [simple('min', `Desde ${filtros.precioMin} €`)] : []),
    ...(filtros.precioMax ? [simple('max', `Hasta ${filtros.precioMax} €`)] : []),
  ];

  return { filtros, etiquetas, actualizar, alternarLista, limpiar };
}
