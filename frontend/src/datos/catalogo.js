// Cada foto muestra la prenda que se vende. La segunda imagen es un detalle ampliado
// de la misma foto: nunca otra prenda.
const base = 'https://images.unsplash.com/photo-';
const foto = (id) => `${base}${id}?auto=format&fit=crop&w=900&h=1200&q=80`;
const detalle = (id, x, y, zoom) =>
  `${base}${id}?auto=format&fit=crop&crop=focalpoint&fp-x=${x}&fp-y=${y}&fp-z=${zoom}&w=900&h=1200&q=80`;

export const categorias = [
  {
    id: 1,
    nombre: 'Mujer',
    slug: 'mujer',
    descripcion: 'Abrigos con cinturón, vestidos con caída y pantalones de pierna ancha.',
    imagen: foto('1483985988355-763728e1935b'),
  },
  {
    id: 2,
    nombre: 'Hombre',
    slug: 'hombre',
    descripcion: 'Americanas, denim y básicos de algodón que se combinan entre sí.',
    imagen: foto('1617137968427-85924c800a22'),
  },
  {
    id: 3,
    nombre: 'Niños',
    slug: 'ninos',
    descripcion: 'Ropa para moverse, mancharse y volver a la lavadora.',
    imagen: foto('1503919545889-aef636e10ad4'),
  },
  {
    id: 4,
    nombre: 'Accesorios',
    slug: 'accesorios',
    descripcion: 'Bolsos, zapatos y piezas pequeñas que terminan el conjunto.',
    imagen: foto('1590874103328-eac38a683ce7'),
  },
];

export const marcas = [
  { id: 1, nombre: 'ZAR', slug: 'zar' },
  { id: 2, nombre: 'ZAR Estudio', slug: 'zar-estudio' },
  { id: 3, nombre: 'ZAR Básicos', slug: 'zar-basicos' },
];

const color = (nombre, hex) => ({ nombre, hex });
const TALLAS_MUJER = ['XS', 'S', 'M', 'L', 'XL'];
const TALLAS_HOMBRE = ['S', 'M', 'L', 'XL', 'XXL'];
const TALLAS_NINOS = ['2-3', '4-5', '6-7', '8-9', '10-11'];

const prenda = (id, nombre, categoria, marca, precio, precioAnterior, tela, descripcion, imagenes, tallas, colores, marcasDe = '') => ({
  id,
  nombre,
  slug: nombre
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-'),
  descripcion,
  precio,
  precioAnterior,
  categoria,
  marca,
  composicion: tela,
  imagenes,
  tallas,
  colores,
  destacado: marcasDe.includes('d'),
  novedad: marcasDe.includes('n'),
});

const par = (id, x = 0.5, y = 0.4, zoom = 2) => [foto(id), detalle(id, x, y, zoom)];

export const productos = [
  prenda(1, 'Abrigo de paño con cinturón', 'mujer', 'zar-estudio', 119.95, 149.95, '70% lana, 30% poliamida',
    'Abrigo por debajo de la rodilla con solapa ancha. El cinturón del mismo paño marca la cintura y se puede llevar suelto.',
    par('1539533018447-63fcce2678e3', 0.5, 0.45), TALLAS_MUJER, [color('Camel', '#b98a4b')], 'dn'),
  prenda(2, 'Vestido cruzado de flores', 'mujer', 'zar', 49.95, 59.95, '100% viscosa',
    'Vestido cruzado con lazada lateral y abertura delantera. Tejido ligero que se mueve al caminar.',
    par('1496747611176-843222e1e57c', 0.45, 0.35), TALLAS_MUJER, [color('Crudo estampado', '#efe6d3')], 'dn'),
  prenda(3, 'Vestido camisero vaquero', 'mujer', 'zar', 45.95, null, '100% algodón',
    'Vestido de manga corta en denim lavado, abotonado de arriba abajo y con falda de vuelo.',
    par('1591369822096-ffd140ec948f', 0.5, 0.25), TALLAS_MUJER, [color('Azul lavado', '#6f8fb0')], 'n'),
  prenda(4, 'Vestido rojo con cinturón', 'mujer', 'zar', 55.95, 69.95, '100% viscosa',
    'Vestido midi con escote en pico, manga con volante y cinturón ancho incluido.',
    par('1572804013309-59a88b7e92f1', 0.5, 0.45), TALLAS_MUJER, [color('Rojo', '#c4272e')], 'd'),
  prenda(5, 'Vestido largo de fiesta', 'mujer', 'zar-estudio', 89.95, null, '100% poliéster reciclado',
    'Vestido hasta los pies con cuerpo ajustado y falda de gran vuelo.',
    par('1595777457583-95e059d581b8', 0.5, 0.35), ['XS', 'S', 'M', 'L'], [color('Rojo', '#b3202c')], 'n'),
  prenda(6, 'Camisa de rayas con lazada', 'mujer', 'zar', 32.95, null, '100% algodón',
    'Camisa de rayas finas con cuello alto anudado y puño ancho. Se lleva por dentro o suelta.',
    [detalle('1583496661160-fb5886a0aaaa', 0.45, 0.3, 1.5), foto('1583496661160-fb5886a0aaaa')], TALLAS_MUJER, [color('Blanco y negro', '#e9e9ea')], 'n'),
  prenda(7, 'Falda corta con vuelo', 'mujer', 'zar', 29.95, 35.95, '65% poliéster, 35% viscosa',
    'Falda por encima de la rodilla, de cintura alta y pliegues abiertos. Cremallera lateral invisible.',
    [detalle('1583496661160-fb5886a0aaaa', 0.45, 0.78, 1.5), foto('1583496661160-fb5886a0aaaa')], TALLAS_MUJER, [color('Negro', '#141414')], 'd'),
  prenda(8, 'Falda plisada midi', 'mujer', 'zar', 39.95, null, '100% poliéster satinado',
    'Falda plisada con cintura elástica. El pliegue fijo no necesita plancha.',
    par('1577900232427-18219b9166a0', 0.6, 0.35), TALLAS_MUJER, [color('Rosa palo', '#d9bfc0')], 'd'),
  prenda(9, 'Pantalón fluido con puño', 'mujer', 'zar', 35.95, 42.95, '100% lyocell',
    'Pantalón de tiro alto con caída suave, bolsillos delanteros y puño ajustado al tobillo.',
    par('1594633312681-425c7b97ccd1', 0.5, 0.2), TALLAS_MUJER, [color('Rosa empolvado', '#c99a92')], ''),
  prenda(10, 'Pantalón ancho de rayas', 'mujer', 'zar-estudio', 45.95, null, '60% viscosa, 40% poliéster',
    'Pantalón de pierna muy ancha con raya vertical que alarga la figura.',
    par('1509631179647-0177331693ae', 0.45, 0.65, 1.7), TALLAS_MUJER, [color('Negro y blanco', '#1b1b1d')], 'n'),
  prenda(11, 'Jersey de rombos', 'mujer', 'zar', 45.95, 55.95, '50% lana, 50% acrílico',
    'Jersey amplio de punto grueso con dibujo geométrico y hombro caído.',
    par('1475180098004-ca77a66827be', 0.5, 0.35, 2.2), ['XS', 'S', 'M', 'L'], [color('Crudo y tostado', '#d9b48a')], 'd'),
  prenda(12, 'Poncho de punto con flecos', 'mujer', 'zar', 39.95, null, '100% algodón',
    'Poncho de punto abierto con escote en pico y fleco en todo el bajo. Talla única.',
    par('1434389677669-e08b4cac3105', 0.5, 0.75), ['Única'], [color('Crudo', '#e8dfcf')], ''),
  prenda(13, 'Cazadora de campo', 'mujer', 'zar', 69.95, 85.95, '100% algodón encerado',
    'Cazadora amplia con cuatro bolsillos y cuello camisero. Pensada para llevar capas debajo.',
    par('1544022613-e87ca75a784a', 0.55, 0.45), TALLAS_MUJER, [color('Verde oliva', '#5b5a3c')], ''),

  prenda(20, 'Camiseta de algodón', 'hombre', 'zar-basicos', 15.95, null, '100% algodón peinado',
    'Camiseta de cuello redondo y corte recto, con algodón de 180 g que no se transparenta.',
    par('1521572163474-6864f9cf17ab', 0.5, 0.3), TALLAS_HOMBRE, [color('Blanco', '#ffffff')], 'd'),
  prenda(21, 'Sudadera sin capucha', 'hombre', 'zar-basicos', 29.95, null, '80% algodón, 20% poliéster',
    'Sudadera de felpa por dentro con cuello, puños y bajo de canalé.',
    par('1620799140408-edc6dcb6d633', 0.5, 0.3), TALLAS_HOMBRE, [color('Blanco roto', '#f3f1ef')], 'n'),
  prenda(22, 'Sudadera con capucha', 'hombre', 'zar-basicos', 35.95, 42.95, '80% algodón, 20% poliéster',
    'Sudadera con capucha forrada, bolsillo canguro y puños de canalé.',
    par('1556821840-3a63f95609a7', 0.45, 0.35, 1.8), TALLAS_HOMBRE, [color('Gris jaspeado', '#9aa3a8')], 'd'),
  prenda(23, 'Camisa de algodón tupido', 'hombre', 'zar', 32.95, null, '100% algodón',
    'Camisa de cuello clásico con bolsillo en el pecho. Disponible en tres tonos lisos.',
    par('1602810318383-e386cc2a3ccf', 0.55, 0.45, 1.8), TALLAS_HOMBRE,
    [color('Gris', '#5a5a60'), color('Crudo', '#e4dcc8'), color('Burdeos', '#5c1f36')], 'n'),
  prenda(24, 'Americana de cuadros', 'hombre', 'zar-estudio', 109.95, 139.95, '65% lana, 35% poliéster',
    'Americana entallada de dos botones con cuadro ventana. Se vende por separado del pantalón.',
    par('1594938298603-c8148c4dae35', 0.5, 0.3, 1.8), TALLAS_HOMBRE, [color('Azul', '#44597c')], 'dn'),
  prenda(25, 'Americana negra', 'hombre', 'zar-estudio', 99.95, null, '65% lana, 35% poliéster',
    'Americana lisa de un botón. Con camiseta para diario y con camisa para una cena.',
    par('1617127365659-c47fa864d8bc', 0.5, 0.5, 1.8), TALLAS_HOMBRE, [color('Negro', '#121212')], 'd'),
  prenda(26, 'Cazadora vaquera', 'hombre', 'zar', 59.95, 74.95, '100% algodón',
    'Cazadora de denim oscuro con cuello de pana en contraste y botones metálicos.',
    par('1611312449408-fcece27cdbb7', 0.5, 0.25), TALLAS_HOMBRE, [color('Azul oscuro', '#2a3650')], 'd'),
  prenda(27, 'Cazadora bomber', 'hombre', 'zar', 55.95, null, '100% poliamida',
    'Bomber ligera con cremallera, bolsillos con broche y canalé en cuello y puños.',
    par('1591047139829-d91aecb6caea', 0.5, 0.45), TALLAS_HOMBRE, [color('Teja', '#a9583a')], 'n'),
  prenda(28, 'Cazadora de piel', 'hombre', 'zar-estudio', 149.95, 189.95, '100% piel ovina',
    'Cazadora motera con cierre cruzado y hombreras. La piel cede y se adapta con el uso.',
    par('1551028719-00167b16eac5', 0.45, 0.45, 1.8), ['S', 'M', 'L', 'XL'], [color('Negro', '#171717')], ''),
  prenda(29, 'Pantalón recto', 'hombre', 'zar', 39.95, null, '98% algodón, 2% elastano',
    'Pantalón de cinco bolsillos y pierna recta en sarga oscura con un punto de elasticidad.',
    par('1624378439575-d8705ad7ae80', 0.5, 0.15), ['28', '30', '32', '34', '36'], [color('Azul noche', '#262c37')], 'd'),

  prenda(40, 'Impermeable con capucha', 'ninos', 'zar', 39.95, 49.95, '100% poliéster recubierto',
    'Impermeable hasta la rodilla con capucha y costuras selladas. Se seca con un paño.',
    par('1503919545889-aef636e10ad4', 0.45, 0.6, 2.4), TALLAS_NINOS, [color('Amarillo', '#e0a51f')], 'dn'),
  prenda(41, 'Blusa de lunares', 'ninos', 'zar', 19.95, null, '100% algodón',
    'Blusa amplia de manga larga con lunares grandes y botones en la espalda.',
    par('1518831959646-742c3a14ebf7', 0.5, 0.6), TALLAS_NINOS, [color('Blanco y negro', '#f0f0f0')], 'n'),
  prenda(42, 'Conjunto de cárdigan y bermuda', 'ninos', 'zar-estudio', 34.95, 42.95, '100% algodón',
    'Cárdigan de punto fino y bermuda a juego para celebraciones.',
    par('1519238263530-99bdd11df2ea', 0.5, 0.4, 1.8), TALLAS_NINOS, [color('Azul', '#27408f')], 'd'),
  prenda(43, 'Camiseta de algodón infantil', 'ninos', 'zar-basicos', 9.95, null, '100% algodón',
    'Camiseta de cuello redondo que aguanta lavados frecuentes a 40 grados.',
    par('1471286174890-9c112ffca5b4', 0.5, 0.65, 1.8), TALLAS_NINOS, [color('Frambuesa', '#c81f45')], ''),
  prenda(44, 'Mono de borreguito', 'ninos', 'zar', 27.95, null, '100% poliéster reciclado',
    'Mono con capucha de orejas y cremallera de arriba abajo para cambiar sin desvestir.',
    par('1522771930-78848d9293e8', 0.5, 0.6, 1.8), ['3-6 m', '6-12 m', '12-18 m'], [color('Pardo', '#75685f')], 'd'),

  prenda(60, 'Bolso de mano con candado', 'accesorios', 'zar-estudio', 79.95, 99.95, 'Piel vacuna',
    'Bolso rígido de asa corta con bandolera extraíble y cierre metálico.',
    par('1584917865442-de89df76afd3', 0.5, 0.65), ['Única'], [color('Coral', '#d5452f')], 'd'),
  prenda(61, 'Bolso trenzado', 'accesorios', 'zar-estudio', 89.95, null, 'Fibra natural y piel',
    'Bolso con cuerpo trenzado, tapa de piel y asa superior.',
    par('1590874103328-eac38a683ce7', 0.5, 0.65), ['Única'], [color('Naranja', '#d9692c')], 'n'),
  prenda(62, 'Mochila urbana', 'accesorios', 'zar', 44.95, 54.95, '100% poliéster reciclado',
    'Mochila de líneas limpias con compartimento acolchado para portátil de 15 pulgadas.',
    par('1553062407-98eeb64c6a62', 0.45, 0.5), ['Única'], [color('Azul marino', '#262c47')], 'n'),
  prenda(63, 'Reloj de correa de piel', 'accesorios', 'zar', 59.95, null, 'Acero y piel',
    'Reloj de esfera blanca con índices finos y caja de tono rosado.',
    par('1524592094714-0f0654e20314', 0.5, 0.45, 1.6), ['Única'], [color('Tostado', '#6d5848')], 'd'),
  prenda(64, 'Cartera de piel', 'accesorios', 'zar', 29.95, null, 'Piel vacuna',
    'Cartera plegable con seis ranuras para tarjetas y espacio para billetes.',
    par('1627123424574-724758594e93', 0.5, 0.45, 1.8), ['Única'], [color('Marrón', '#6b3a28')], ''),
  prenda(65, 'Zapato de ante con cordones', 'accesorios', 'zar-estudio', 74.95, 89.95, 'Ante y goma',
    'Zapato bajo de cordones con pespunte visible y suela en contraste.',
    par('1560343090-f0409e92791a', 0.5, 0.55), ['38', '39', '40', '41', '42', '43', '44'], [color('Verde', '#2f7a68')], 'n'),
  prenda(66, 'Zapato de tacón estampado', 'accesorios', 'zar-estudio', 64.95, null, 'Textil y piel',
    'Zapato de salón con tacón fino de 9 cm y estampado de flores.',
    par('1543163521-1bf539c55dd2', 0.35, 0.65), ['36', '37', '38', '39', '40', '41'], [color('Azul estampado', '#2c5fa8')], 'n'),
];
