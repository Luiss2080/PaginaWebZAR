// Caja por turno, apartados con señal y compras a proveedores.
import { ESTADO, FECHA } from './campos';

export const caja = {
  caja: {
    titulo: 'Caja', singular: 'turno', detalle: 'Apertura, arqueo y cierre', icono: 'candado', grupo: 'Ventas', nombre: 'numero', debajo: 'persona', alta: 'Abrir la caja', sinEdicion: true,
    encabezado: ['Caja por', 'turnos'], subtitulo: 'Cuenta solo el efectivo. Un turno cerrado no se modifica.', busca: 'Turno, persona o nota', estados: ['abierta', 'cerrada'], orden: ['fecha', 'desc'], porFecha: true,
    columnas: [{ clave: 'numero', titulo: 'Turno', orden: 'numero' }, { clave: 'esperado', titulo: 'Esperado', tipo: 'dinero' }, { clave: 'contado', titulo: 'Contado', tipo: 'dinero' }, { clave: 'diferencia', titulo: 'Diferencia', tipo: 'dinero' }, ESTADO, { ...FECHA, titulo: 'Apertura' }],
    datos: [{ clave: 'persona', titulo: 'Abrió' }, { ...FECHA, titulo: 'Apertura' }, { clave: 'cerrado_por', titulo: 'Cerró' }, { clave: 'cerrado_en', titulo: 'Cierre', tipo: 'momento' }],
    campos: [{ clave: 'fondo', titulo: 'Efectivo con el que empieza (€)', tipo: 'dinero', obligatorio: true, ayuda: 'El cambio que dejas en la caja al abrir.' }],
    vacio: 'Abre la primera para controlar el efectivo del día.'
  },
  apartados: {
    titulo: 'Apartados', singular: 'apartado', detalle: 'Prendas reservadas con señal', icono: 'etiqueta', grupo: 'Ventas', nombre: 'numero', debajo: 'cliente', enlace: ['Apartar en mostrador', 'mostrador'],
    encabezado: ['Apartados con', 'señal'], subtitulo: 'La prenda queda reservada y se entrega cuando está saldada.', busca: 'Número, cliente o teléfono', estados: ['apartado', 'listo', 'vencido', 'entregado', 'cancelado'], orden: ['vence', 'asc'], porFecha: true,
    columnas: [{ clave: 'numero', titulo: 'Apartado' }, { clave: 'total', titulo: 'Total', tipo: 'dinero', orden: 'total' }, { clave: 'abonado', titulo: 'Abonado', tipo: 'dinero' }, { clave: 'saldo', titulo: 'Saldo', tipo: 'dinero' }, { clave: 'vence', titulo: 'Límite', tipo: 'fecha', orden: 'vence' }, ESTADO],
    datos: [{ clave: 'cliente', titulo: 'Cliente' }, { clave: 'telefono', titulo: 'Teléfono' }, { clave: 'vence', titulo: 'Límite', tipo: 'fecha' }, { clave: 'persona', titulo: 'Atendió' }, FECHA],
    vacio: 'Se crean desde el mostrador, eligiendo «Apartar» en el ticket.'
  },
  compras: {
    titulo: 'Compras', singular: 'compra', detalle: 'Reposición de prendas', icono: 'camion', grupo: 'Abastecimiento', nombre: 'numero', debajo: 'proveedor', borrar: true, alta: 'Nueva compra',
    encabezado: ['Compras a', 'proveedores'], subtitulo: 'Al recibir una compra, sus prendas se suman al inventario.', busca: 'Número, proveedor o nota', estados: ['borrador', 'pedida', 'recibida', 'cancelada'], orden: ['fecha', 'desc'], porFecha: true,
    editable: (fila) => fila.estado === 'borrador',
    filtros: [{ clave: 'proveedor', titulo: 'Proveedor', origen: 'proveedores' }],
    columnas: [{ clave: 'numero', titulo: 'Compra' }, { clave: 'unidades', titulo: 'Prendas', tipo: 'numero' }, { clave: 'total', titulo: 'Total', tipo: 'dinero', orden: 'total' }, { clave: 'llega', titulo: 'Llega', tipo: 'fecha', orden: 'llega' }, ESTADO, FECHA],
    datos: [{ clave: 'proveedor', titulo: 'Proveedor' }, { clave: 'unidades', titulo: 'Prendas', tipo: 'numero' }, { clave: 'llega', titulo: 'Llega', tipo: 'fecha' }, { clave: 'recibida_el', titulo: 'Recibida', tipo: 'fecha' }, { clave: 'persona', titulo: 'La creó' }, FECHA],
    campos: [{ clave: 'proveedor', titulo: 'Proveedor', origen: 'proveedores', obligatorio: true, maximo: 160 }, { clave: 'llega', titulo: 'Cuándo llega', tipo: 'fecha' }, { clave: 'nota', titulo: 'Nota', tipo: 'largo', ancho: true }],
    vacio: 'Crea la primera, añade las prendas y pídela a tu proveedor.'
  }
};
