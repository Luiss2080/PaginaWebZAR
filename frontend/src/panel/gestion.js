// Módulos de gestión: gastos, tareas y comunicados.
import { ESTADO, FECHA, pares } from './campos';

export const RUBROS = { alquiler: 'Alquiler', sueldos: 'Sueldos', servicios: 'Servicios', publicidad: 'Publicidad', transporte: 'Transporte', insumos: 'Insumos', impuestos: 'Impuestos', otros: 'Otros' };
export const PRIORIDADES = { alta: 'Alta', media: 'Media', baja: 'Baja' };

export const gestion = {
  gastos: {
    titulo: 'Gastos', singular: 'gasto', detalle: 'Pagos del negocio', icono: 'recibo', grupo: 'Dinero', nombre: 'concepto', debajo: 'proveedor', borrar: true, alta: 'Nuevo gasto',
    encabezado: ['Gastos del', 'negocio'], subtitulo: 'Lo pagado se descuenta en el balance del mes.', busca: 'Concepto, proveedor o nota', estados: ['vencido', 'por_pagar', 'pagado'], orden: ['dia', 'desc'], porFecha: true,
    filtros: [{ clave: 'rubro', titulo: 'Rubro', opciones: pares(RUBROS) }, { clave: 'proveedor', titulo: 'Proveedor', origen: 'proveedores' }],
    columnas: [{ clave: 'concepto', titulo: 'Concepto', orden: 'concepto' }, { clave: 'rubro', titulo: 'Rubro', textos: RUBROS }, { clave: 'dia', titulo: 'Fecha', tipo: 'fecha', orden: 'dia' }, { clave: 'importe', titulo: 'Importe', tipo: 'dinero', orden: 'importe' }, ESTADO],
    datos: [{ clave: 'rubro', titulo: 'Rubro', textos: RUBROS }, { clave: 'dia', titulo: 'Fecha', tipo: 'fecha' }, { clave: 'proveedor', titulo: 'Proveedor' }, { clave: 'importe', titulo: 'Importe', tipo: 'dinero' }, { clave: 'persona', titulo: 'Lo cargó' }],
    campos: [
      { clave: 'concepto', titulo: 'Concepto', obligatorio: true, maximo: 160 }, { clave: 'rubro', titulo: 'Rubro', tipo: 'lista', opciones: pares(RUBROS), obligatorio: true }, { clave: 'importe', titulo: 'Importe (€)', tipo: 'dinero', obligatorio: true },
      { clave: 'dia', titulo: 'Fecha de pago', tipo: 'fecha', obligatorio: true }, { clave: 'proveedor', titulo: 'Proveedor', origen: 'proveedores', maximo: 160 }, { clave: 'pagado', titulo: 'Ya está pagado', tipo: 'si' }, { clave: 'nota', titulo: 'Nota', tipo: 'largo', ancho: true }
    ],
    vacio: 'Registra el alquiler, los sueldos o los servicios para ver el resultado del mes.'
  },
  tareas: {
    titulo: 'Tareas', singular: 'tarea', detalle: 'Pendientes del equipo', icono: 'tareas', grupo: 'Organización', nombre: 'titulo', debajo: 'responsable', borrar: true, alta: 'Nueva tarea',
    encabezado: ['Tareas del', 'equipo'], subtitulo: 'Asigna un responsable y una fecha para que aparezca en la agenda.', busca: 'Tarea, detalle o responsable', estados: ['pendiente', 'en_curso', 'hecha'], orden: ['vence', 'asc'], porFecha: true,
    filtros: [{ clave: 'prioridad', titulo: 'Prioridad', opciones: pares(PRIORIDADES) }, { clave: 'responsable', titulo: 'Responsable', origen: 'equipo' }],
    columnas: [{ clave: 'titulo', titulo: 'Tarea', orden: 'titulo' }, { clave: 'prioridad', titulo: 'Prioridad', textos: PRIORIDADES }, { clave: 'vence', titulo: 'Vence', tipo: 'fecha', orden: 'vence' }, ESTADO],
    datos: [{ clave: 'responsable', titulo: 'Responsable' }, { clave: 'prioridad', titulo: 'Prioridad', textos: PRIORIDADES }, { clave: 'vence', titulo: 'Vence', tipo: 'fecha' }, { clave: 'persona', titulo: 'La creó' }, FECHA],
    campos: [
      { clave: 'titulo', titulo: 'Tarea', obligatorio: true, maximo: 160, ancho: true }, { clave: 'responsable_id', titulo: 'Responsable', tipo: 'lista', origen: 'equipo' }, { clave: 'prioridad', titulo: 'Prioridad', tipo: 'lista', opciones: pares(PRIORIDADES), obligatorio: true, defecto: 'media' },
      { clave: 'vence', titulo: 'Vence', tipo: 'fecha' }, { clave: 'detalle', titulo: 'Detalle', tipo: 'largo', ancho: true }
    ],
    vacio: 'Anota la primera y reparte el trabajo.'
  },
  comunicados: {
    titulo: 'Comunicados', singular: 'comunicado', detalle: 'Avisos internos', icono: 'altavoz', grupo: 'Organización', nombre: 'titulo', debajo: 'persona', borrar: true, alta: 'Nuevo comunicado',
    encabezado: ['Comunicados', 'internos'], subtitulo: 'Los ve solo el equipo, en el inicio del panel.', busca: 'Título, texto o persona', estados: ['fijado', 'publicado'], orden: ['fecha', 'desc'], porFecha: true,
    columnas: [{ clave: 'titulo', titulo: 'Comunicado', orden: 'titulo' }, { clave: 'texto', titulo: 'Texto', tipo: 'largo' }, ESTADO, FECHA], datos: [{ clave: 'persona', titulo: 'Lo escribió' }, FECHA],
    campos: [{ clave: 'titulo', titulo: 'Título', obligatorio: true, maximo: 160 }, { clave: 'fijado', titulo: 'Fijar primero en el inicio', tipo: 'si' }, { clave: 'texto', titulo: 'Texto', tipo: 'largo', obligatorio: true, ancho: true }],
    vacio: 'Escribe el primero para avisar algo a todo el equipo.'
  }
};
