import { FichaComunicado, FichaGasto, FichaTarea } from './Gestion';
import { FichaDevolucion, FichaPedido } from './Pedido';
import { FichaInventario, FichaPrenda } from './Prenda';
import { FichaCliente, FichaCupon, FichaMensaje, FichaResena } from './Relacion';

export const fichas = {
  gastos: FichaGasto, tareas: FichaTarea, comunicados: FichaComunicado,
  pedidos: FichaPedido, devoluciones: FichaDevolucion, prendas: FichaPrenda, inventario: FichaInventario,
  clientes: FichaCliente, cupones: FichaCupon, resenas: FichaResena, mensajes: FichaMensaje,
};
