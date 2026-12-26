// Módulos de la operación diaria: libro, movimientos, proveedores, documentos, incidencias y reuniones.
import { ESTADO, FECHA, pares } from './campos';
import { dinero, numero } from './formato';
import { PRIORIDADES, RUBROS } from './gestion';

export const CATEGORIAS = { aporte: 'Aporte del dueño', prestamo: 'Préstamo', intereses: 'Intereses', apartados: 'Señales retenidas', ajuste: 'Ajuste', otros: 'Otros' };
export const TIPOS_DOCUMENTO = { contrato: 'Contrato', licencia: 'Licencia', seguro: 'Seguro', factura: 'Factura', garantia: 'Garantía', otro: 'Otro' };
export const TIPOS_INCIDENCIA = { prenda: 'Prenda con defecto', entrega: 'Entrega', cobro: 'Cobro', local: 'Local', otro: 'Otro' };
const TIPOS_MOVIMIENTO = { ingreso: 'Ingreso', egreso: 'Egreso' };
export const ORIGENES = { pedidos: 'Venta', compras: 'Compra a proveedor', gastos: 'Gasto', movimientos: 'Movimiento manual' };
const RUBROS_PROVEEDOR = { prendas: 'Prendas', ...RUBROS };
const PERSONA = { clave: 'persona', titulo: 'Lo cargó' };

export const operacion = {
  libro: {
    titulo: 'Libro', singular: 'asiento', soloVer: true, detalle: 'Todo lo que entra y sale', icono: 'libro', grupo: 'Dinero', nombre: 'concepto', debajo: 'detalle', textosDebajo: CATEGORIAS,
    encabezado: ['Libro de ingresos y', 'egresos'], subtitulo: 'Ventas cobradas, compras, gastos pagados y movimientos manuales, en un solo lugar.', busca: 'Concepto o detalle', estados: ['ingreso', 'egreso'], orden: ['dia', 'desc'], porFecha: true,
    filtros: [{ clave: 'origen', titulo: 'Origen', opciones: pares(ORIGENES) }],
    cifras: ({ resumen, importes: { ingreso = 0, egreso = 0 } }) => [['Asientos', numero(resumen.total)], ['Ingresos', dinero(ingreso), 'ok'], ['Egresos', dinero(egreso), 'espera'], ['Resultado', dinero(ingreso - egreso), ingreso < egreso ? 'mal' : 'curso']],
    columnas: [{ clave: 'concepto', titulo: 'Concepto', orden: 'concepto' }, { clave: 'origen', titulo: 'Origen', textos: ORIGENES }, { clave: 'dia', titulo: 'Fecha', tipo: 'fecha', orden: 'dia' }, ESTADO, { clave: 'importe', titulo: 'Importe', tipo: 'dinero', orden: 'importe' }],
    vacio: 'Se completa solo con lo que cobras y pagas.'
  },
  movimientos: {
    titulo: 'Movimientos', singular: 'movimiento', detalle: 'Aportes, préstamos y ajustes', icono: 'dinero', grupo: 'Dinero', nombre: 'concepto', alta: 'Nuevo movimiento', sinEdicion: true,
    encabezado: ['Movimientos', 'manuales'], subtitulo: 'No se editan ni se borran: si hay un error, se anulan con su motivo.', busca: 'Concepto o nota', estados: ['vigente', 'anulado'], orden: ['dia', 'desc'], porFecha: true,
    filtros: [{ clave: 'tipo', titulo: 'Tipo', opciones: pares(TIPOS_MOVIMIENTO) }, { clave: 'categoria', titulo: 'Categoría', opciones: pares(CATEGORIAS) }],
    columnas: [{ clave: 'concepto', titulo: 'Concepto', orden: 'concepto' }, { clave: 'tipo', titulo: 'Tipo', textos: TIPOS_MOVIMIENTO }, { clave: 'categoria', titulo: 'Categoría', textos: CATEGORIAS }, { clave: 'dia', titulo: 'Fecha', tipo: 'fecha', orden: 'dia' }, { clave: 'importe', titulo: 'Importe', tipo: 'dinero', orden: 'importe' }, ESTADO],
    datos: [{ clave: 'tipo', titulo: 'Tipo', textos: TIPOS_MOVIMIENTO }, { clave: 'categoria', titulo: 'Categoría', textos: CATEGORIAS }, { clave: 'dia', titulo: 'Fecha', tipo: 'fecha' }, PERSONA],
    campos: [
      { clave: 'concepto', titulo: 'Concepto', obligatorio: true, maximo: 160 }, { clave: 'tipo', titulo: 'Tipo', tipo: 'lista', opciones: pares(TIPOS_MOVIMIENTO), obligatorio: true, defecto: 'ingreso' }, { clave: 'categoria', titulo: 'Categoría', tipo: 'lista', opciones: pares(CATEGORIAS), obligatorio: true },
      { clave: 'importe', titulo: 'Importe (€)', tipo: 'dinero', obligatorio: true }, { clave: 'dia', titulo: 'Fecha', tipo: 'fecha', obligatorio: true, defecto: 'hoy' }, { clave: 'nota', titulo: 'Nota', tipo: 'largo', ancho: true }
    ],
    vacio: 'Registra un aporte, un préstamo o un ajuste que no sea venta ni gasto.'
  },
  proveedores: {
    titulo: 'Proveedores', singular: 'proveedor', detalle: 'A quién le compras y pagas', icono: 'proveedor', grupo: 'Abastecimiento', nombre: 'nombre', debajo: 'contacto', borrar: true, alta: 'Nuevo proveedor',
    encabezado: ['Proveedores del', 'negocio'], subtitulo: 'Cada ficha reúne sus compras, sus gastos y sus documentos.', busca: 'Nombre, contacto, teléfono o correo', estados: ['activo', 'inactivo'], orden: ['nombre', 'asc'],
    filtros: [{ clave: 'rubro', titulo: 'Rubro', opciones: pares(RUBROS_PROVEEDOR) }],
    columnas: [{ clave: 'nombre', titulo: 'Proveedor', orden: 'nombre' }, { clave: 'rubro', titulo: 'Rubro', textos: RUBROS_PROVEEDOR }, { clave: 'telefono', titulo: 'Teléfono' }, { clave: 'pagado', titulo: 'Pagado', tipo: 'dinero', orden: 'pagado' }, { clave: 'debe', titulo: 'Por pagar', tipo: 'dinero', orden: 'debe' }, ESTADO],
    datos: [{ clave: 'rubro', titulo: 'Rubro', textos: RUBROS_PROVEEDOR }, { clave: 'contacto', titulo: 'Contacto' }, { clave: 'telefono', titulo: 'Teléfono' }, { clave: 'correo', titulo: 'Correo' }, { clave: 'direccion', titulo: 'Dirección' }],
    campos: [
      { clave: 'nombre', titulo: 'Nombre', obligatorio: true, maximo: 160 }, { clave: 'rubro', titulo: 'Rubro', tipo: 'lista', opciones: pares(RUBROS_PROVEEDOR), obligatorio: true }, { clave: 'contacto', titulo: 'Persona de contacto', maximo: 120 }, { clave: 'telefono', titulo: 'Teléfono', maximo: 30 },
      { clave: 'correo', titulo: 'Correo', tipo: 'correo' }, { clave: 'direccion', titulo: 'Dirección', maximo: 255 }, { clave: 'nota', titulo: 'Nota', tipo: 'largo', ancho: true }, { clave: 'activo', titulo: 'Seguimos trabajando con este proveedor', tipo: 'si', defecto: true }
    ],
    vacio: 'Registra a quién le compras o le pagas servicios.'
  },
  documentos: {
    titulo: 'Documentos', singular: 'documento', detalle: 'Contratos y vencimientos', icono: 'documento', grupo: 'Organización', nombre: 'titulo', debajo: 'titular', borrar: true, alta: 'Nuevo documento',
    encabezado: ['Documentos y', 'vencimientos'], subtitulo: 'Avisan 30 días antes de vencer.', busca: 'Título, número o titular', estados: ['vencido', 'por_vencer', 'vigente', 'sin_vencimiento'], orden: ['vence', 'asc'], porFecha: true,
    filtros: [{ clave: 'tipo', titulo: 'Tipo', opciones: pares(TIPOS_DOCUMENTO) }],
    columnas: [{ clave: 'titulo', titulo: 'Documento', orden: 'titulo' }, { clave: 'tipo', titulo: 'Tipo', textos: TIPOS_DOCUMENTO }, { clave: 'numero', titulo: 'Número' }, { clave: 'vence', titulo: 'Vence', tipo: 'fecha', orden: 'vence' }, ESTADO],
    datos: [{ clave: 'tipo', titulo: 'Tipo', textos: TIPOS_DOCUMENTO }, { clave: 'numero', titulo: 'Número' }, { clave: 'titular', titulo: 'Con quién' }, { clave: 'emitido', titulo: 'Emitido', tipo: 'fecha' }, { clave: 'vence', titulo: 'Vence', tipo: 'fecha' }, PERSONA],
    campos: [
      { clave: 'titulo', titulo: 'Título', obligatorio: true, maximo: 160 }, { clave: 'tipo', titulo: 'Tipo', tipo: 'lista', opciones: pares(TIPOS_DOCUMENTO), obligatorio: true }, { clave: 'numero', titulo: 'Número', maximo: 80 }, { clave: 'titular', titulo: 'Con quién', origen: 'proveedores', maximo: 160 },
      { clave: 'emitido', titulo: 'Emitido', tipo: 'fecha' }, { clave: 'vence', titulo: 'Vence', tipo: 'fecha', ayuda: 'Vacío: no vence.' }, { clave: 'enlace', titulo: 'Enlace a la copia', ancho: true, ayuda: 'Una dirección que empiece con https://' }, { clave: 'nota', titulo: 'Nota', tipo: 'largo', ancho: true }
    ],
    vacio: 'Registra el contrato de alquiler, la licencia o el seguro para que no se te pasen.'
  },
  incidencias: {
    titulo: 'Incidencias', singular: 'incidencia', detalle: 'Problemas por resolver', icono: 'alerta', grupo: 'Organización', nombre: 'titulo', debajo: 'responsable', borrar: true, alta: 'Nueva incidencia',
    encabezado: ['Incidencias por', 'resolver'], subtitulo: 'Prendas con defecto, entregas demoradas y arreglos, con su responsable y su solución.', busca: 'Título, detalle o responsable', estados: ['abierta', 'en_curso', 'resuelta', 'descartada'], orden: ['fecha', 'desc'], porFecha: true,
    filtros: [{ clave: 'tipo', titulo: 'Tipo', opciones: pares(TIPOS_INCIDENCIA) }, { clave: 'prioridad', titulo: 'Prioridad', opciones: pares(PRIORIDADES) }, { clave: 'responsable', titulo: 'Responsable', origen: 'equipo' }],
    columnas: [{ clave: 'titulo', titulo: 'Incidencia', orden: 'titulo' }, { clave: 'tipo', titulo: 'Tipo', textos: TIPOS_INCIDENCIA }, { clave: 'prioridad', titulo: 'Prioridad', textos: PRIORIDADES, orden: 'prioridad' }, ESTADO, FECHA],
    datos: [{ clave: 'tipo', titulo: 'Tipo', textos: TIPOS_INCIDENCIA }, { clave: 'prioridad', titulo: 'Prioridad', textos: PRIORIDADES }, { clave: 'responsable', titulo: 'Responsable' }, { clave: 'costo', titulo: 'Costo', tipo: 'dinero' }, { clave: 'persona', titulo: 'La cargó' }, FECHA],
    campos: [
      { clave: 'titulo', titulo: 'Qué pasó', obligatorio: true, maximo: 160 }, { clave: 'tipo', titulo: 'Tipo', tipo: 'lista', opciones: pares(TIPOS_INCIDENCIA), obligatorio: true }, { clave: 'prioridad', titulo: 'Prioridad', tipo: 'lista', opciones: pares(PRIORIDADES), obligatorio: true, defecto: 'media' },
      { clave: 'responsable_id', titulo: 'Responsable', tipo: 'lista', origen: 'equipo' }, { clave: 'detalle', titulo: 'Detalle', tipo: 'largo', obligatorio: true, ancho: true }
    ],
    vacio: 'Anota aquí lo que salió mal para que alguien se haga cargo.'
  },
  reuniones: {
    titulo: 'Reuniones', singular: 'reunión', detalle: 'Temas, acuerdos y actas', icono: 'personas', grupo: 'Organización', nombre: 'titulo', debajo: 'lugar', borrar: true, alta: 'Nueva reunión',
    encabezado: ['Reuniones y', 'acuerdos'], subtitulo: 'Cada acuerdo queda como una tarea con responsable.', busca: 'Título, lugar o temas', estados: ['programada', 'realizada', 'suspendida'], orden: ['dia', 'desc'], porFecha: true, editable: (fila) => fila.estado === 'programada',
    columnas: [{ clave: 'titulo', titulo: 'Reunión', orden: 'titulo' }, { clave: 'dia', titulo: 'Fecha', tipo: 'fecha', orden: 'dia' }, { clave: 'hora', titulo: 'Hora' }, { clave: 'asistentes', titulo: 'Asistentes', tipo: 'numero' }, { clave: 'acuerdos', titulo: 'Acuerdos', tipo: 'numero' }, ESTADO],
    datos: [{ clave: 'dia', titulo: 'Fecha', tipo: 'fecha' }, { clave: 'hora', titulo: 'Hora' }, { clave: 'lugar', titulo: 'Lugar' }, { clave: 'asistentes', titulo: 'Asistentes', tipo: 'numero' }, { clave: 'persona', titulo: 'La convocó' }],
    campos: [
      { clave: 'titulo', titulo: 'Motivo', obligatorio: true, maximo: 160 }, { clave: 'lugar', titulo: 'Lugar', maximo: 160 }, { clave: 'dia', titulo: 'Fecha', tipo: 'fecha', obligatorio: true }, { clave: 'hora', titulo: 'Hora', tipo: 'hora', obligatorio: true },
      { clave: 'temas', titulo: 'Temas a tratar', tipo: 'largo', ancho: true, ayuda: 'Uno por línea.' }
    ],
    vacio: 'Convoca la primera: aparece en la agenda de todo el equipo.'
  }
};

/** Tablero de compras: pedir y recibir. */
export const tableroCompras = {
  etapas: ['borrador', 'pedida', 'recibida'], consulta: 'orden=fecha&sentido=desc',
  preparar: async (estado, confirmar) => (estado !== 'recibida' || (await confirmar({ titulo: 'Recibir la compra', texto: 'Sus prendas se suman al inventario y el total cuenta en el balance de hoy.', boton: 'Recibir' })) ? { estado } : null),
  tarjeta: { titulo: 'proveedor', datos: [{ clave: 'numero', titulo: 'Compra' }, { clave: 'total', titulo: 'Total', tipo: 'dinero' }, { clave: 'llega', titulo: 'Llega', tipo: 'fecha' }] }
};

/** Tablero de incidencias. Al resolver o descartar pide la solución. */
export const tableroIncidencias = {
  etapas: ['abierta', 'en_curso', 'resuelta'], consulta: 'orden=prioridad&sentido=desc',
  preparar: async (estado, confirmar) => {
    if (estado !== 'resuelta') return { estado };
    const solucion = await confirmar({ titulo: 'Resolver la incidencia', motivo: 'Cómo se resolvió', boton: 'Resolver' });
    return solucion === null ? null : { estado, solucion };
  },
  tarjeta: { titulo: 'titulo', datos: [{ clave: 'responsable', titulo: 'Responsable' }, { clave: 'tipo', titulo: 'Tipo', textos: TIPOS_INCIDENCIA }, { clave: 'prioridad', titulo: 'Prioridad', textos: { alta: 'Prioridad alta', media: 'Prioridad media', baja: 'Prioridad baja' } }] }
};
