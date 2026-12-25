import { FichaComunicado, FichaGasto, FichaTarea } from './Gestion';
import FichaApartado from './Apartado';
import FichaCaja from './Caja';
import FichaCompra from './Compra';
import { FichaAsiento, FichaCuenta, FichaDocumento, FichaIncidencia, FichaMovimiento, FichaProveedor } from './Operacion';
import FichaReunion from './Reunion';
import { FichaDevolucion, FichaPedido } from './Pedido';
import { FichaInventario, FichaPrenda } from './Prenda';
import { FichaCliente, FichaCupon, FichaMensaje, FichaResena } from './Relacion';

export const fichas = {
  libro: FichaAsiento, movimientos: FichaMovimiento, proveedores: FichaProveedor, documentos: FichaDocumento, incidencias: FichaIncidencia, equipo: FichaCuenta,
  reuniones: FichaReunion, caja: FichaCaja, apartados: FichaApartado, compras: FichaCompra,
  gastos: FichaGasto, tareas: FichaTarea, comunicados: FichaComunicado,
  pedidos: FichaPedido, devoluciones: FichaDevolucion, prendas: FichaPrenda, inventario: FichaInventario,
  clientes: FichaCliente, cupones: FichaCupon, resenas: FichaResena, mensajes: FichaMensaje,
};
