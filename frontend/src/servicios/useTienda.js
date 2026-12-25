import { useEffect, useState } from 'react';
import { TIENDA } from '../datos/tienda';
import { COSTO_ENVIO, MINIMO_ENVIO_GRATIS } from '../utils/formato';
import { apiActiva, obtenerTienda } from './api';

const LOCAL = {
  horario: TIENDA.horario,
  diasDevolucion: TIENDA.diasDevolucion,
  anuncios: [],
  zonas: [{ id: 1, nombre: 'Península', pais: 'España', costo: COSTO_ENVIO, gratisDesde: MINIMO_ENVIO_GRATIS, plazo: '2 a 3 días' }],
};
let pedido = null;

/** Ajustes que el equipo cambia desde el panel. Se piden una vez por visita. */
export function useTienda() {
  const [tienda, setTienda] = useState(LOCAL);
  useEffect(() => {
    if (!apiActiva) return undefined;
    let activo = true;
    pedido ??= obtenerTienda().catch(() => { pedido = null; return LOCAL; });
    pedido.then((datos) => activo && setTienda({ ...LOCAL, ...datos, zonas: datos.zonas?.length ? datos.zonas : LOCAL.zonas }));
    return () => { activo = false; };
  }, []);
  return tienda;
}
