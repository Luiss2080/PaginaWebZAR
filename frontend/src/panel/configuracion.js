import { pedirPanel } from '../servicios/api';
import { acciones, estados, modulos } from './modulos';
import { fichas } from './fichas';
import { prepararPaso } from './fichas/pasosPedido';
import { PRIORIDADES, RUBROS } from './gestion';
import { tableroCompras, tableroIncidencias } from './operacion';

const HORAS = Object.fromEntries(Array.from({ length: 24 }, (_, h) => [h, `${String(h).padStart(2, '0')}:00`]));
const SEMANA = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export const configuracion = {
  raiz: '/panel',
  api: pedirPanel,
  marca: { nombre: 'ZAR', lema: 'Panel de gestión', bienvenida: 'Pedidos, catálogo, clientes y campañas de la tienda en un solo lugar.', foto: '/img/product-8.jpg' },
  tiendaPublica: '/',
  modulos,
  estados,
  acciones,
  fichas,
  paginas: {
    inicio: { titulo: 'Inicio', detalle: 'Cómo va la tienda', icono: 'inicio' },
    avisos: { titulo: 'Avisos', detalle: 'Lo que espera respuesta', icono: 'campana' },
    agenda: { titulo: 'Agenda', detalle: 'Reuniones y vencimientos', icono: 'calendario', soloVer: true },
    informes: { titulo: 'Informes', detalle: 'Ventas, prendas y clientes', icono: 'grafico', soloVer: true },
    mostrador: { titulo: 'Mostrador', detalle: 'Vender en la tienda', icono: 'caja' },
    tablero: { titulo: 'Tablero', detalle: 'El trabajo por etapas', icono: 'tablero', con: ['pedidos', 'compras', 'tareas', 'incidencias'] },
    balance: { titulo: 'Balance', detalle: 'Resultado y cierre del mes', icono: 'balance', solo: 'admin' },
    permisos: { titulo: 'Permisos', detalle: 'Qué ve cada rol', icono: 'candado', solo: 'admin' },
    ajustes: { titulo: 'Ajustes', detalle: 'Datos y reglas de la tienda', icono: 'ajustes', solo: 'admin' },
    perfil: { titulo: 'Mi perfil', detalle: 'Tus datos y tu actividad', icono: 'equipo' },
  },
  secciones: [
    { titulo: 'General', detalle: 'Resumen e informes', icono: 'inicio', items: ['inicio', 'avisos', 'agenda', 'informes'] },
    { titulo: 'Ventas', detalle: 'Pedidos y entregas', icono: 'bolsa', items: ['mostrador', 'tablero', 'pedidos', 'apartados', 'devoluciones', 'zonas'] },
    { titulo: 'Catálogo', detalle: 'Prendas y existencias', icono: 'prenda', items: ['prendas', 'inventario', 'categorias', 'marcas'] },
    { titulo: 'Abastecimiento', detalle: 'Compras y proveedores', icono: 'proveedor', items: ['compras', 'proveedores'] },
    { titulo: 'Relación', detalle: 'Clientes y opiniones', icono: 'personas', items: ['clientes', 'resenas', 'mensajes', 'suscriptores'] },
    { titulo: 'Promoción', detalle: 'Cupones y anuncios', icono: 'cupon', items: ['cupones', 'anuncios'] },
    { titulo: 'Dinero', detalle: 'Caja, libro y resultado', icono: 'dinero', items: ['caja', 'libro', 'movimientos', 'gastos', 'balance'] },
    { titulo: 'Organización', detalle: 'Trabajo del equipo', icono: 'tareas', items: ['tareas', 'reuniones', 'incidencias', 'documentos', 'comunicados'] },
    { titulo: 'Administración', detalle: 'Equipo y ajustes', icono: 'ajustes', items: ['equipo', 'permisos', 'auditoria', 'ajustes'] },
  ],
  avisosDe: [['pedidos', 'Pedidos por preparar', '?estado=pending'], ['devoluciones', 'Devoluciones por responder', '?estado=requested'], ['resenas', 'Reseñas por aprobar', '?estado=pending'], ['mensajes', 'Mensajes sin leer', '?estado=new'], ['inventario', 'Variantes por agotarse', '?estado=baja'], ['gastos', 'Gastos vencidos', '?estado=vencido'], ['tareas', 'Tareas pendientes', '?estado=pendiente'],
    ['apartados', 'Apartados vencidos', '?estado=vencido'], ['compras', 'Compras por recibir', '?estado=pedida'], ['documentos', 'Documentos por vencer', '?orden=vence&sentido=asc'], ['incidencias', 'Incidencias abiertas', '?estado=abierta']],
  buscarEn: [['pedidos', 'pedidos', 'bolsa'], ['prendas', 'prendas', 'prenda'], ['clientes', 'clientes', 'personas'], ['apartados', 'apartados', 'etiqueta'], ['proveedores', 'proveedores', 'proveedor']],
  accesoRapido: { texto: 'Vender', ruta: 'mostrador' },
  accesos: ['mostrador', 'caja', 'apartados', 'inventario'],
  tablero: {
    pedidos: {
      etapas: ['pending', 'processing', 'shipped', 'delivered'], consulta: 'orden=fecha&sentido=desc', preparar: prepararPaso,
      tarjeta: { titulo: 'cliente', datos: [{ clave: 'numero', titulo: 'Pedido' }, { clave: 'total', titulo: 'Total', tipo: 'dinero' }, { clave: 'fecha', titulo: 'Fecha', tipo: 'fecha' }] },
    },
    tareas: {
      etapas: ['pendiente', 'en_curso', 'hecha'], consulta: 'orden=vence&sentido=asc',
      tarjeta: { titulo: 'titulo', datos: [{ clave: 'responsable', titulo: 'Responsable' }, { clave: 'vence', titulo: 'Vence', tipo: 'fecha' }, { clave: 'prioridad', titulo: 'Prioridad', textos: Object.fromEntries(Object.entries(PRIORIDADES).map(([k, v]) => [k, `Prioridad ${v.toLowerCase()}`])) }] },
    },
    compras: tableroCompras, incidencias: tableroIncidencias,
  },
  coloresPedido: { pending: '#c07a10', processing: '#2a5f9e', shipped: '#e28a5e', delivered: '#1f8a6f', cancelled: '#a02a3c' },
  informes: {
    ventas: { titulo: 'Ventas por día', detalle: 'Pedidos e importe de cada jornada', nombre: 'Día', unidades: 'Pedidos', icono: 'grafico', dia: true },
    prendas: { titulo: 'Prendas más vendidas', detalle: 'Unidades e importe por prenda', nombre: 'Prenda', icono: 'prenda' },
    categorias: { titulo: 'Ventas por categoría', detalle: 'Qué parte del catálogo vende más', nombre: 'Categoría', icono: 'carpeta' },
    marcas: { titulo: 'Ventas por marca', detalle: 'Comparación entre firmas', nombre: 'Marca', icono: 'etiqueta' },
    tallas: { titulo: 'Tallas y colores', detalle: 'Las variantes que más salen', nombre: 'Variante', icono: 'cajas' },
    clientes: { titulo: 'Mejores clientes', detalle: 'Quién compra más en el periodo', nombre: 'Cliente', unidades: 'Pedidos', icono: 'personas' },
    pagos: { titulo: 'Métodos de pago', detalle: 'Cómo prefieren pagar', nombre: 'Método', unidades: 'Pedidos', icono: 'dinero' },
    cupones: { titulo: 'Uso de cupones', detalle: 'Descuento entregado por código', nombre: 'Cupón', unidades: 'Pedidos', importe: 'Descuento', icono: 'cupon' },
    inventario: { titulo: 'Valor del inventario', detalle: 'Existencias actuales a precio de venta', nombre: 'Prenda', importe: 'Valor', icono: 'tienda', fijo: true },
    horas: { titulo: 'Ventas por hora', detalle: 'En qué momento del día se vende', nombre: 'Hora', unidades: 'Pedidos', icono: 'registro', textos: HORAS },
    semana: { titulo: 'Ventas por día de la semana', detalle: 'Qué días conviene reforzar', nombre: 'Día', unidades: 'Pedidos', icono: 'calendario', textos: SEMANA },
    compras: { titulo: 'Compras por proveedor', detalle: 'A quién le compras más', nombre: 'Proveedor', unidades: 'Prendas', icono: 'proveedor' },
    gastos: { titulo: 'Gastos por rubro', detalle: 'En qué se fue el dinero', nombre: 'Rubro', unidades: 'Pagos', icono: 'recibo', textos: RUBROS },
  },
  ajustes: [
    { clave: 'tienda_nombre', titulo: 'Nombre de la tienda', obligatorio: true },
    { clave: 'tienda_horario', titulo: 'Horario de atención', obligatorio: true, ayuda: 'Se muestra al pie de la tienda.' },
    { clave: 'whatsapp', titulo: 'WhatsApp', obligatorio: true, ayuda: 'Con código de país y sin espacios.' },
    { clave: 'dias_devolucion', titulo: 'Días para devolver', tipo: 'numero', obligatorio: true, ayuda: 'Plazo que se aplica a los pedidos entregados.' },
    { clave: 'stock_minimo', titulo: 'Aviso de existencias', tipo: 'numero', obligatorio: true, ayuda: 'Desde esta cantidad la variante se marca por agotarse.' },
    { clave: 'meta_mensual', titulo: 'Meta de ventas del mes (€)', tipo: 'dinero', ayuda: 'El inicio muestra el avance. Vacía: sin meta.' },
  ],
};
