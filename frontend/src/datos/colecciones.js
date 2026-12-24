const foto = (id, ancho = 1400) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${ancho}&q=80`;

// `prendas` son slugs del catálogo: si una deja de existir, simplemente no se muestra.
export const COLECCIONES = [
  {
    slug: 'blanco-y-negro',
    nombre: 'Blanco y negro',
    texto: 'Ocho piezas que se combinan a ciegas. Si dudas por la mañana, empieza por aquí.',
    imagen: foto('1617127365659-c47fa864d8bc'),
    alt: 'Hombre con americana negra y camiseta oscura',
    claves: ['Una pieza negra marca la línea', 'El blanco cerca de la cara', 'Un solo accesorio con color'],
    prendas: ['americana-negra', 'camiseta-de-algodon', 'pantalon-ancho-de-rayas', 'camisa-de-rayas-con-lazada', 'falda-corta-con-vuelo', 'cazadora-de-piel', 'sudadera-sin-capucha', 'blusa-de-lunares'],
  },
  {
    slug: 'tonos-tierra',
    nombre: 'Tonos tierra',
    texto: 'Camel, crudo, oliva y teja. Colores que se llevan bien entre ellos y con la piel.',
    imagen: foto('1539533018447-63fcce2678e3'),
    alt: 'Mujer con abrigo camel con cinturón',
    claves: ['Del más claro al más oscuro, de dentro afuera', 'Lana, ante y piel juntos', 'Sin negro: mejor marrón'],
    prendas: ['abrigo-de-pano-con-cinturon', 'jersey-de-rombos', 'poncho-de-punto-con-flecos', 'cazadora-de-campo', 'cazadora-bomber', 'cartera-de-piel', 'reloj-de-correa-de-piel', 'mono-de-borreguito'],
  },
  {
    slug: 'denim',
    nombre: 'Todo denim',
    texto: 'Del azul lavado al casi negro. Con el tiempo se ajusta a quien lo lleva.',
    imagen: foto('1604176354204-9268737828e4'),
    alt: 'Pila de vaqueros en distintos tonos de azul',
    claves: ['Dos azules distintos, nunca casi iguales', 'Zapato limpio debajo', 'Lávalo poco y del revés'],
    prendas: ['cazadora-vaquera', 'vaquero-de-cinco-bolsillos', 'vestido-camisero-vaquero', 'pantalon-recto', 'mochila-urbana'],
  },
  {
    slug: 'para-una-cena',
    nombre: 'Para una cena',
    texto: 'Piezas con más presencia para salir, sin estrenar de pies a cabeza.',
    imagen: foto('1595777457583-95e059d581b8'),
    alt: 'Mujer con vestido rojo largo',
    claves: ['Una prenda protagonista y el resto callado', 'Zapato antes que bolso', 'Llévate una capa para la vuelta'],
    prendas: ['vestido-largo-de-fiesta', 'vestido-rojo-con-cinturon', 'americana-de-cuadros', 'falda-plisada-midi', 'zapato-de-tacon-estampado', 'bolso-de-mano-con-candado', 'americana-negra'],
  },
];

export const buscarColeccion = (slug) => COLECCIONES.find((coleccion) => coleccion.slug === slug);
