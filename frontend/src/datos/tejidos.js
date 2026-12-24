const foto = (id, x, y, zoom) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&crop=focalpoint&fp-x=${x}&fp-y=${y}&fp-z=${zoom}&w=1200&h=1100&q=80`;

export const TEJIDOS = [
  {
    nombre: 'Lana',
    busca: 'lana',
    imagen: foto('1539533018447-63fcce2678e3', 0.5, 0.45, 2.2),
    alt: 'Paño de lana camel de un abrigo, de cerca',
    tacto: 'Abriga sin pesar y deja respirar. Las arrugas se van solas al colgarla.',
    cuidados: ['Airear antes que lavar', 'A mano o programa de lana, en frío', 'Secar en plano, lejos del calor'],
  },
  {
    nombre: 'Algodón',
    busca: 'algodón',
    imagen: foto('1523381210434-271e8be1f52b', 0.4, 0.3, 1.3),
    alt: 'Camisetas de algodón verde grisáceo colgadas en perchas de madera',
    tacto: 'Fresco, resistente y suave. Es el que mejor aguanta el uso diario.',
    cuidados: ['Lavar a 30 o 40 grados', 'Del revés si tiene color', 'Planchar algo húmedo'],
  },
  {
    nombre: 'Denim',
    busca: 'vaquer',
    imagen: foto('1604176354204-9268737828e4', 0.6, 0.45, 1.5),
    alt: 'Pila de vaqueros en distintos tonos de azul',
    tacto: 'Rígido el primer día y a tu medida al mes. El color baja con los lavados.',
    cuidados: ['Lavar poco, en frío y del revés', 'Aparte las primeras veces', 'Sin secadora'],
  },
  {
    nombre: 'Piel',
    busca: 'piel',
    imagen: foto('1551028719-00167b16eac5', 0.45, 0.45, 1.8),
    alt: 'Solapa y cremallera de una cazadora de piel negra',
    tacto: 'Cede y se marca con los años. Una buena pieza mejora con el uso.',
    cuidados: ['Paño seco, nunca lavadora', 'Crema nutritiva una vez al año', 'Percha ancha y sin plástico'],
  },
];
