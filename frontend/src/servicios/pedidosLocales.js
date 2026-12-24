import { guardar, leer } from './almacenamiento';

const CLAVE = 'zar-pedidos';

/** Sin API, los pedidos viven en este navegador con la misma forma que devuelve el servidor. */
export const leerPedidosLocales = () => leer(CLAVE, []);

export function guardarPedidoLocal({ lineas, envio, total }) {
  const pedido = {
    numero: `ZAR-${Date.now().toString().slice(-8)}`,
    fecha: new Date().toISOString(),
    estado: 'pending',
    envio,
    total,
    items: lineas.map((linea) => ({
      nombre: linea.nombre,
      imagen: linea.imagen,
      cantidad: linea.cantidad,
      precio: linea.precio,
      total: linea.precio * linea.cantidad,
    })),
  };
  guardar(CLAVE, [pedido, ...leerPedidosLocales()]);
  return pedido;
}
