// Qué muestra y qué edita cada módulo. Las claves coinciden con las de la API del panel.
import { ESTADO, FECHA, pares } from './campos';
import { gestion } from './gestion';
import { caja } from './modulosCaja';
import { operacion } from './operacion';

export const PAGOS = { pending: 'Por cobrar', paid: 'Pagado', failed: 'Rechazado', refunded: 'Devuelto' };
export const PAGO_MOSTRADOR = { efectivo: 'Efectivo', tarjeta: 'Tarjeta', bizum: 'Bizum' };
export const METODOS = { paypal: 'PayPal', 'contra-reembolso': 'Contra reembolso', ...PAGO_MOSTRADOR };
export const ETIQUETAS = { preferente: 'Preferente', mayorista: 'Compra por cantidad', atencion: 'Atender con cuidado' };
const CANALES = { web: 'Web', mostrador: 'Mostrador' };
const TIPOS_CUPON = { percent: 'Porcentaje', amount: 'Importe fijo', shipping: 'Envío gratis' };
const ROLES = { admin: 'Administración', manager: 'Encargado' };
const VIGENCIA = [
  { clave: 'inicia', titulo: 'Empieza', tipo: 'fecha', ayuda: 'Vacío: desde hoy.' },
  { clave: 'termina', titulo: 'Termina', tipo: 'fecha', ayuda: 'Vacío: sin vencimiento.' },
];

export const modulos = {
  ...gestion, ...caja, ...operacion,
  pedidos: {
    titulo: 'Pedidos', singular: 'pedido', detalle: 'Ventas, pagos y entregas', icono: 'bolsa', grupo: 'Ventas', nombre: 'numero',
    encabezado: ['Pedidos de la', 'tienda'], subtitulo: 'Prepara, envía y cobra cada compra desde su ficha.', busca: 'Número, cliente, correo o dirección',
    estados: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'], orden: ['fecha', 'desc'], porFecha: true, debajo: 'correo',
    filtros: [{ clave: 'pago', titulo: 'Pago', opciones: pares(PAGOS) }, { clave: 'metodo', titulo: 'Método', opciones: pares(METODOS) }, { clave: 'canal', titulo: 'Origen', opciones: pares(CANALES) }],
    columnas: [{ clave: 'numero', titulo: 'Pedido', orden: 'numero' }, { clave: 'cliente', titulo: 'Cliente', orden: 'cliente' }, { clave: 'prendas', titulo: 'Prendas', tipo: 'numero' }, { clave: 'total', titulo: 'Total', tipo: 'dinero', orden: 'total' }, { clave: 'pago', titulo: 'Pago', textos: PAGOS }, ESTADO, FECHA],
    vacio: 'Las compras confirmadas en la tienda aparecen aquí.',
  },
  devoluciones: {
    titulo: 'Devoluciones', singular: 'devolución', detalle: 'Solicitudes y reembolsos', icono: 'vuelta', grupo: 'Ventas', nombre: 'numero',
    encabezado: ['Solicitudes de', 'devolución'], subtitulo: 'Al marcar una devolución como recibida, las prendas vuelven al inventario.', busca: 'Pedido, cliente o motivo',
    estados: ['requested', 'approved', 'received', 'refunded', 'rejected'], orden: ['fecha', 'desc'], porFecha: true, debajo: 'motivo',
    columnas: [{ clave: 'numero', titulo: 'Pedido' }, { clave: 'cliente', titulo: 'Cliente' }, { clave: 'total', titulo: 'Importe', tipo: 'dinero', orden: 'total' }, ESTADO, FECHA],
    vacio: 'Los clientes las piden desde sus pedidos entregados.',
  },
  zonas: {
    titulo: 'Zonas de envío', singular: 'zona', detalle: 'Tarifas y plazos', icono: 'camion', grupo: 'Ventas', nombre: 'nombre', borrar: true, alta: 'Nueva zona',
    encabezado: ['Zonas de', 'envío'], subtitulo: 'Estas tarifas son las que cobra la tienda al confirmar un pedido.', busca: 'Zona o país', estados: ['activa', 'pausada'], orden: ['nombre', 'asc'], debajo: 'pais',
    columnas: [{ clave: 'nombre', titulo: 'Zona', orden: 'nombre' }, { clave: 'costo', titulo: 'Tarifa', tipo: 'dinero', orden: 'costo' }, { clave: 'gratis_desde', titulo: 'Gratis desde', tipo: 'dinero' }, { clave: 'plazo', titulo: 'Plazo' }, ESTADO],
    campos: [{ clave: 'nombre', titulo: 'Nombre', obligatorio: true }, { clave: 'pais', titulo: 'País', obligatorio: true, defecto: 'España' }, { clave: 'costo', titulo: 'Tarifa (€)', tipo: 'dinero', obligatorio: true }, { clave: 'gratis_desde', titulo: 'Gratis desde (€)', tipo: 'dinero', ayuda: 'Vacío: nunca es gratis.' }, { clave: 'plazo', titulo: 'Plazo', ayuda: 'Por ejemplo: 2 a 3 días.' }, { clave: 'activa', titulo: 'Disponible en la tienda', tipo: 'si', defecto: true }],
    vacio: 'Crea la primera para poder vender con envío.',
  },
  prendas: {
    titulo: 'Prendas', singular: 'prenda', detalle: 'Catálogo, precios y fotos', icono: 'prenda', grupo: 'Catálogo', nombre: 'nombre', borrar: true, ocultar: true, alta: 'Nueva prenda',
    encabezado: ['Catálogo de', 'prendas'], subtitulo: 'Lo que guardas aquí se ve al momento en la tienda.', busca: 'Nombre, código, categoría o marca', estados: ['venta', 'oferta', 'agotada', 'oculta'], orden: ['fecha', 'desc'], debajo: 'categoria',
    filtros: [{ clave: 'categoria', titulo: 'Categoría', origen: 'categorias' }, { clave: 'marca', titulo: 'Marca', origen: 'marcas' }],
    columnas: [{ clave: 'nombre', titulo: 'Prenda', orden: 'nombre' }, { clave: 'sku', titulo: 'Código' }, { clave: 'marca', titulo: 'Marca' }, { clave: 'precio', titulo: 'Precio', tipo: 'dinero', orden: 'precio' }, { clave: 'precio_oferta', titulo: 'Oferta', tipo: 'dinero' }, { clave: 'stock', titulo: 'Existencias', tipo: 'numero', orden: 'stock' }, ESTADO],
    datos: [{ clave: 'sku', titulo: 'Código' }, { clave: 'categoria', titulo: 'Categoría' }, { clave: 'marca', titulo: 'Marca' }, { clave: 'composicion', titulo: 'Composición' }, { clave: 'precio', titulo: 'Precio', tipo: 'dinero' }, { clave: 'precio_oferta', titulo: 'Oferta', tipo: 'dinero' }, { clave: 'stock', titulo: 'Existencias', tipo: 'numero' }, { clave: 'destacada', titulo: 'Destacada', tipo: 'si' }, { clave: 'novedad', titulo: 'Novedad', tipo: 'si' }, { clave: 'fecha', titulo: 'Creada', tipo: 'fecha' }],
    campos: [
      { clave: 'nombre', titulo: 'Nombre', obligatorio: true, maximo: 255 }, { clave: 'sku', titulo: 'Código interno', maximo: 50 },
      { clave: 'categoria_id', titulo: 'Categoría', tipo: 'lista', origen: 'categorias', obligatorio: true }, { clave: 'marca_id', titulo: 'Marca', tipo: 'lista', origen: 'marcas' },
      { clave: 'precio', titulo: 'Precio (€)', tipo: 'dinero', obligatorio: true }, { clave: 'precio_oferta', titulo: 'Precio de oferta (€)', tipo: 'dinero', ayuda: 'Vacío: sin oferta.' },
      { clave: 'descripcion', titulo: 'Descripción', tipo: 'largo', ancho: true }, { clave: 'composicion', titulo: 'Composición', ancho: true, maximo: 255, ayuda: 'Por ejemplo: 70% lana, 30% poliamida.' }, { clave: 'imagen', titulo: 'Foto principal', tipo: 'foto', ancho: true, ayuda: 'Una imagen de la tienda, como /img/product-1.jpg, o una dirección https.' },
      { clave: 'tallas', titulo: 'Tallas', solo: 'alta', defecto: 'S, M, L', ayuda: 'Separadas por comas. Las existencias se cargan después en Inventario.' }, { clave: 'color', titulo: 'Color', solo: 'alta', defecto: 'Negro' }, { clave: 'tono', titulo: 'Tono del color', tipo: 'color', solo: 'alta', defecto: '#141210' },
      { clave: 'visible', titulo: 'Visible en la tienda', tipo: 'si', defecto: true }, { clave: 'destacada', titulo: 'Destacada en el inicio', tipo: 'si' }, { clave: 'novedad', titulo: 'Marcar como novedad', tipo: 'si' },
    ],
    vacio: 'Crea la primera para abrir la tienda.',
  },
  inventario: {
    titulo: 'Inventario', singular: 'variante', detalle: 'Existencias por talla y color', icono: 'cajas', grupo: 'Catálogo', nombre: 'prenda', borrar: true, alta: 'Nueva variante',
    encabezado: ['Inventario por', 'talla y color'], subtitulo: 'Cada entrada, salida y venta queda registrada con su autor.', busca: 'Prenda, talla o color', estados: ['suficiente', 'baja', 'agotada'], orden: ['stock', 'asc'],
    filtros: [{ clave: 'prenda', titulo: 'Prenda', origen: 'prendas' }],
    columnas: [{ clave: 'prenda', titulo: 'Prenda', orden: 'prenda' }, { clave: 'talla', titulo: 'Talla', orden: 'talla' }, { clave: 'color', titulo: 'Color', tipo: 'color' }, { clave: 'stock', titulo: 'Existencias', tipo: 'numero', orden: 'stock' }, ESTADO],
    campos: [{ clave: 'prenda_id', titulo: 'Prenda', tipo: 'lista', origen: 'prendas', obligatorio: true }, { clave: 'talla', titulo: 'Talla', obligatorio: true, maximo: 20 }, { clave: 'color', titulo: 'Color', obligatorio: true, maximo: 50 }, { clave: 'tono', titulo: 'Tono', tipo: 'color', obligatorio: true, defecto: '#141210' }],
    vacio: 'Agrega una talla o un color a tus prendas.',
  },
  categorias: {
    titulo: 'Categorías', singular: 'categoría', detalle: 'Cómo se ordena la tienda', icono: 'carpeta', grupo: 'Catálogo', nombre: 'nombre', borrar: true, alta: 'Nueva categoría',
    encabezado: ['Categorías del', 'catálogo'], subtitulo: 'Las activas aparecen en el menú de la tienda.', busca: 'Nombre o descripción', estados: ['activa', 'oculta'], orden: ['nombre', 'asc'],
    columnas: [{ clave: 'nombre', titulo: 'Categoría', orden: 'nombre' }, { clave: 'descripcion', titulo: 'Descripción', tipo: 'largo' }, { clave: 'prendas', titulo: 'Prendas', tipo: 'numero', orden: 'prendas' }, ESTADO],
    campos: [{ clave: 'nombre', titulo: 'Nombre', obligatorio: true, maximo: 100 }, { clave: 'activa', titulo: 'Visible en la tienda', tipo: 'si', defecto: true }, { clave: 'descripcion', titulo: 'Descripción', tipo: 'largo', ancho: true }],
    vacio: 'Crea una para agrupar tus prendas.',
  },
  marcas: {
    titulo: 'Marcas', singular: 'marca', detalle: 'Firmas que vendes', icono: 'etiqueta', grupo: 'Catálogo', nombre: 'nombre', borrar: true, alta: 'Nueva marca',
    encabezado: ['Marcas que', 'vendes'], subtitulo: 'Sirven para filtrar el catálogo.', busca: 'Nombre de la marca', estados: ['en_uso', 'sin_prendas'], orden: ['nombre', 'asc'],
    columnas: [{ clave: 'nombre', titulo: 'Marca', orden: 'nombre' }, { clave: 'prendas', titulo: 'Prendas', tipo: 'numero', orden: 'prendas' }, ESTADO],
    campos: [{ clave: 'nombre', titulo: 'Nombre', obligatorio: true, maximo: 100 }], vacio: 'Agrega la primera marca.',
  },
  clientes: {
    titulo: 'Clientes', singular: 'cliente', detalle: 'Compradores y su historial', icono: 'personas', grupo: 'Relación', nombre: 'nombre', persona: true, debajo: 'correo',
    encabezado: ['Clientes y su', 'historial'], subtitulo: 'Quién compra, cuánto y cada cuánto.', busca: 'Nombre, correo o teléfono', estados: ['frecuente', 'comprador', 'sin_compras', 'bloqueado'], orden: ['fecha', 'desc'], porFecha: true, filtros: [{ clave: 'etiqueta', titulo: 'Etiqueta', opciones: pares(ETIQUETAS) }],
    columnas: [{ clave: 'nombre', titulo: 'Cliente', orden: 'nombre' }, { clave: 'telefono', titulo: 'Teléfono' }, { clave: 'pedidos', titulo: 'Pedidos', tipo: 'numero', orden: 'pedidos' }, { clave: 'gastado', titulo: 'Comprado', tipo: 'dinero', orden: 'gastado' }, ESTADO, { ...FECHA, titulo: 'Desde', tipo: 'fecha' }],
    datos: [{ clave: 'correo', titulo: 'Correo' }, { clave: 'telefono', titulo: 'Teléfono' }, { clave: 'etiqueta', titulo: 'Etiqueta', textos: ETIQUETAS }, { clave: 'pedidos', titulo: 'Pedidos', tipo: 'numero' }, { clave: 'gastado', titulo: 'Comprado', tipo: 'dinero' }, { ...FECHA, titulo: 'Desde', tipo: 'fecha' }],
    campos: [{ clave: 'nombres', titulo: 'Nombres', obligatorio: true }, { clave: 'apellidos', titulo: 'Apellidos' }, { clave: 'telefono', titulo: 'Teléfono', maximo: 20 }, { clave: 'activo', titulo: 'Puede comprar', tipo: 'si', defecto: true }],
    vacio: 'Las cuentas se crean desde la tienda.',
  },
  resenas: {
    titulo: 'Reseñas', singular: 'reseña', detalle: 'Opiniones por aprobar', icono: 'estrella', grupo: 'Relación', nombre: 'prenda', borrar: true, debajo: 'titulo',
    encabezado: ['Reseñas de', 'prendas'], subtitulo: 'Solo las aprobadas se publican en la tienda.', busca: 'Prenda, autor o texto', estados: ['pending', 'approved', 'rejected'], orden: ['fecha', 'desc'],
    filtros: [{ clave: 'nota', titulo: 'Puntuación', opciones: [5, 4, 3, 2, 1].map((n) => [n, `${n} de 5`]) }],
    columnas: [{ clave: 'prenda', titulo: 'Prenda' }, { clave: 'autor', titulo: 'Autor' }, { clave: 'nota', titulo: 'Puntuación', tipo: 'nota', orden: 'nota' }, ESTADO, FECHA], vacio: 'Los clientes opinan desde la ficha de cada prenda.',
  },
  mensajes: {
    titulo: 'Mensajes', singular: 'mensaje', detalle: 'Consultas de contacto', icono: 'sobre', grupo: 'Relación', nombre: 'nombre', borrar: true, persona: true, debajo: 'correo',
    encabezado: ['Mensajes de', 'contacto'], subtitulo: 'Lo que escriben desde la página de contacto.', busca: 'Nombre, correo o texto', estados: ['new', 'read', 'answered', 'archived'], orden: ['fecha', 'desc'], porFecha: true,
    columnas: [{ clave: 'nombre', titulo: 'Persona', orden: 'nombre' }, { clave: 'asunto', titulo: 'Asunto' }, { clave: 'texto', titulo: 'Mensaje', tipo: 'largo' }, ESTADO, FECHA], datos: [{ clave: 'correo', titulo: 'Correo' }, { clave: 'asunto', titulo: 'Asunto' }, FECHA], vacio: 'Cuando alguien escriba, aparecerá aquí.',
  },
  suscriptores: {
    titulo: 'Suscriptores', singular: 'suscriptor', detalle: 'Lista del boletín', icono: 'boletin', grupo: 'Relación', nombre: 'correo', borrar: true, alta: 'Agregar correo',
    encabezado: ['Lista del', 'boletín'], subtitulo: 'Expórtala para usarla en tu herramienta de correo.', busca: 'Correo', estados: ['activo', 'retirado'], orden: ['fecha', 'desc'], porFecha: true,
    columnas: [{ clave: 'correo', titulo: 'Correo', orden: 'correo' }, ESTADO, FECHA], campos: [{ clave: 'correo', titulo: 'Correo', tipo: 'correo', obligatorio: true }, { clave: 'activo', titulo: 'Recibe el boletín', tipo: 'si', defecto: true }], vacio: 'La suscripción está al pie de la tienda.',
  },
  cupones: {
    titulo: 'Cupones', singular: 'cupón', detalle: 'Descuentos con código', icono: 'cupon', grupo: 'Promoción', nombre: 'codigo', borrar: true, alta: 'Nuevo cupón', debajo: 'descripcion',
    encabezado: ['Cupones de', 'descuento'], subtitulo: 'El cliente escribe el código al confirmar su pedido.', busca: 'Código o descripción', estados: ['activo', 'programado', 'vencido', 'pausado'], orden: ['codigo', 'asc'],
    filtros: [{ clave: 'tipo', titulo: 'Tipo', opciones: pares(TIPOS_CUPON) }],
    columnas: [{ clave: 'codigo', titulo: 'Código', orden: 'codigo' }, { clave: 'tipo', titulo: 'Tipo', textos: TIPOS_CUPON }, { clave: 'valor', titulo: 'Valor', tipo: 'numero' }, { clave: 'minimo', titulo: 'Compra mínima', tipo: 'dinero' }, { clave: 'usos', titulo: 'Usos', tipo: 'numero', orden: 'usos' }, ESTADO, { clave: 'termina', titulo: 'Termina', tipo: 'fecha', orden: 'termina' }],
    campos: [{ clave: 'codigo', titulo: 'Código', obligatorio: true, maximo: 40, ayuda: 'Letras, números y guiones. Se guarda en mayúsculas.' }, { clave: 'tipo', titulo: 'Tipo', tipo: 'lista', opciones: pares(TIPOS_CUPON), obligatorio: true, defecto: 'percent' }, { clave: 'valor', titulo: 'Valor', tipo: 'dinero', ayuda: 'Porcentaje o euros, según el tipo.' }, { clave: 'minimo', titulo: 'Compra mínima (€)', tipo: 'dinero' }, { clave: 'usos_maximos', titulo: 'Límite de usos', tipo: 'numero', ayuda: 'Vacío: sin límite.' }, { clave: 'activo', titulo: 'Activo', tipo: 'si', defecto: true }, ...VIGENCIA, { clave: 'descripcion', titulo: 'Descripción interna', ancho: true, maximo: 255 }],
    vacio: 'Crea un código para tu próxima campaña.',
  },
  anuncios: {
    titulo: 'Anuncios', singular: 'anuncio', detalle: 'Cinta superior de la tienda', icono: 'altavoz', grupo: 'Promoción', nombre: 'texto', borrar: true, alta: 'Nuevo anuncio',
    encabezado: ['Anuncios de la', 'cabecera'], subtitulo: 'Se muestran sobre el menú de la tienda mientras estén vigentes.', busca: 'Texto del anuncio', estados: ['activo', 'programado', 'vencido', 'pausado'], orden: ['inicia', 'desc'],
    columnas: [{ clave: 'texto', titulo: 'Anuncio', tipo: 'largo' }, { clave: 'enlace', titulo: 'Enlace' }, { clave: 'inicia', titulo: 'Empieza', tipo: 'fecha', orden: 'inicia' }, { clave: 'termina', titulo: 'Termina', tipo: 'fecha', orden: 'termina' }, ESTADO],
    campos: [{ clave: 'texto', titulo: 'Texto', obligatorio: true, maximo: 160, ancho: true }, { clave: 'enlace', titulo: 'Enlace', ayuda: 'Una página de la tienda, como /novedades.' }, { clave: 'activo', titulo: 'Activo', tipo: 'si', defecto: true }, ...VIGENCIA], vacio: 'Escribe el primero para destacar una campaña.',
  },
  equipo: {
    titulo: 'Equipo', singular: 'cuenta', detalle: 'Cuentas y permisos', icono: 'equipo', grupo: 'Administración', nombre: 'nombre', persona: true, debajo: 'correo', alta: 'Nueva cuenta', solo: 'admin',
    encabezado: ['Equipo y', 'permisos'], subtitulo: 'Administración accede a todo; Encargado no ve equipo, auditoría ni ajustes.', busca: 'Nombre o correo', estados: ['activo', 'inactivo'], orden: ['nombre', 'asc'],
    filtros: [{ clave: 'rol', titulo: 'Rol', opciones: pares(ROLES) }],
    columnas: [{ clave: 'nombre', titulo: 'Persona', orden: 'nombre' }, { clave: 'rol', titulo: 'Rol', textos: ROLES }, { clave: 'ultimo_ingreso', titulo: 'Último ingreso', tipo: 'momento', orden: 'ultimo_ingreso' }, ESTADO],
    campos: [{ clave: 'nombres', titulo: 'Nombres', obligatorio: true }, { clave: 'apellidos', titulo: 'Apellidos' }, { clave: 'correo', titulo: 'Correo', tipo: 'correo', obligatorio: true }, { clave: 'rol', titulo: 'Rol', tipo: 'lista', opciones: pares(ROLES), obligatorio: true, defecto: 'manager' }, { clave: 'clave', titulo: 'Contraseña', tipo: 'clave', ayuda: 'Mínimo 8 caracteres. Al editar, déjala vacía para no cambiarla.' }, { clave: 'activo', titulo: 'Puede ingresar', tipo: 'si', defecto: true }],
    vacio: 'Invita a la primera persona.',
  },
  auditoria: {
    titulo: 'Auditoría', singular: 'registro', detalle: 'Quién hizo qué y cuándo', icono: 'registro', grupo: 'Administración', nombre: 'persona', persona: true, solo: 'admin',
    encabezado: ['Registro de', 'actividad'], subtitulo: 'Todo cambio del panel queda aquí y no se puede borrar.', busca: 'Persona, acción o detalle', estados: ['altas', 'cambios', 'bajas', 'ingresos'], orden: ['fecha', 'desc'], porFecha: true,
    filtros: [{ clave: 'entidad', titulo: 'Módulo', opciones: ['pedidos', 'apartados', 'caja', 'devoluciones', 'prendas', 'inventario', 'compras', 'proveedores', 'clientes', 'cupones', 'resenas', 'mensajes', 'movimientos', 'gastos', 'balance', 'tareas', 'reuniones', 'incidencias', 'documentos', 'comunicados', 'equipo', 'permisos', 'ajustes'].map((c) => [c, c === 'resenas' ? 'reseñas' : c]) }],
    columnas: [{ clave: 'persona', titulo: 'Persona', orden: 'persona' }, { clave: 'accion', titulo: 'Acción', textos: {} }, { clave: 'entidad', titulo: 'Módulo' }, { clave: 'detalle', titulo: 'Detalle', tipo: 'largo' }, ESTADO, FECHA], vacio: 'Los cambios aparecerán aquí.',
  },
};

export const acciones = { crear: 'Creado', editar: 'Editado', eliminar: 'Eliminado', ocultar: 'Ocultada', estado: 'Cambio de estado', pago: 'Cambio de pago', ajustar: 'Movimiento de existencias', responder: 'Respuesta', nota: 'Nota interna', pagar: 'Pago registrado', repetir: 'Repetido', cerrar: 'Cierre', reabrir: 'Mes reabierto', vender: 'Venta en mostrador',
  mover: 'Movimiento de caja', abonar: 'Abono', entregar: 'Entregado', anular: 'Anulado', prorrogar: 'Nueva fecha límite', linea: 'Prenda añadida', quitar: 'Prenda quitada', renovar: 'Renovado', comentar: 'Seguimiento', asistencia: 'Asistencia', acuerdo: 'Acuerdo', cancelar: 'Suspendida', desbloquear: 'Acceso desbloqueado', ingreso: 'Ingreso', ingreso_fallido: 'Ingreso rechazado' };
modulos.auditoria.columnas[1].textos = acciones;

export const estados = {
  pending: ['Pendiente', 'espera'], processing: ['En preparación', 'curso'], shipped: ['Enviado', 'otro'], delivered: ['Entregado', 'ok'], cancelled: ['Anulado', 'mal'],
  requested: ['Solicitada', 'espera'], approved: ['Aprobada', 'ok'], received: ['Recibida', 'curso'], refunded: ['Reembolsada', 'otro'], rejected: ['Rechazada', 'mal'], paid: ['Pagado', 'ok'], failed: ['Rechazado', 'mal'],
  new: ['Nuevo', 'espera'], read: ['Leído', 'curso'], answered: ['Respondido', 'ok'], archived: ['Archivado', ''],
  venta: ['A la venta', 'ok'], oferta: ['En oferta', 'curso'], agotada: ['Agotada', 'mal'], oculta: ['Oculta', ''], suficiente: ['Suficiente', 'ok'], baja: ['Por agotarse', 'espera'],
  activa: ['Activa', 'ok'], pausada: ['Pausada', ''], activo: ['Activo', 'ok'], inactivo: ['Inactivo', 'mal'], pausado: ['Pausado', ''], programado: ['Programado', 'curso'], vencido: ['Vencido', 'mal'], retirado: ['Dado de baja', ''],
  en_uso: ['Con prendas', 'ok'], sin_prendas: ['Sin prendas', ''], frecuente: ['Frecuente', 'ok'], comprador: ['Una compra', 'curso'], sin_compras: ['Sin compras', ''], bloqueado: ['Bloqueado', 'mal'],
  por_pagar: ['Por pagar', 'espera'], pagado: ['Pagado', 'ok'], pendiente: ['Pendiente', 'espera'], en_curso: ['En curso', 'curso'], hecha: ['Hecha', 'ok'], fijado: ['Fijado', 'otro'], publicado: ['Publicado', 'ok'],
  abierta: ['Abierta', 'espera'], cerrada: ['Cerrada', 'ok'], apartado: ['Apartado', 'curso'], listo: ['Listo para entregar', 'ok'], entregado: ['Entregado', 'ok'], cancelado: ['Anulado', 'mal'], vigente: ['Vigente', 'ok'], anulado: ['Anulado', 'mal'], por_vencer: ['Por vencer', 'espera'], sin_vencimiento: ['Sin vencimiento', ''],
  borrador: ['Borrador', ''], pedida: ['Pedida', 'espera'], recibida: ['Recibida', 'ok'], cancelada: ['Cancelada', 'mal'], resuelta: ['Resuelta', 'ok'], descartada: ['Descartada', ''],
  programada: ['Programada', 'curso'], realizada: ['Realizada', 'ok'], suspendida: ['Suspendida', 'mal'], ingreso: ['Ingreso', 'ok'], egreso: ['Egreso', 'espera'],
  altas: ['Alta', 'ok'], cambios: ['Cambio', 'curso'], bajas: ['Baja', 'mal'], ingresos: ['Ingreso', ''],
};
