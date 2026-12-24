const foto = (id, ancho, alto) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${ancho}&h=${alto}&q=80`;

// `prendas` son slugs del catálogo: si una deja de existir, simplemente no se muestra.
export const CAPITULOS = [
  {
    id: 'oficina',
    titulo: 'Lunes de oficina',
    texto: 'Una americana hace el trabajo; el resto puede ser cómodo. Con camisa para la reunión y con camiseta para el resto del día.',
    portada: { src: foto('1617137968427-85924c800a22', 1200, 1500), alt: 'Hombre con traje azul y zapatos marrones caminando' },
    segunda: { src: foto('1483985988355-763728e1935b', 900, 1100), alt: 'Mujer con abrigo burdeos y gafas de sol con bolsas en la mano' },
    prendas: ['americana-de-cuadros', 'camisa-de-algodon-tupido', 'camisa-de-rayas-con-lazada', 'falda-corta-con-vuelo'],
  },
  {
    id: 'sabado',
    titulo: 'Sábado sin plan',
    texto: 'Denim, punto y zapato bajo. Prendas que aguantan un café largo, un paseo y una cena que no estaba prevista.',
    portada: { src: foto('1516257984-b1b4d707412e', 1200, 1500), alt: 'Hombre ajustándose una cazadora vaquera clara' },
    segunda: { src: foto('1475180098004-ca77a66827be', 900, 1100), alt: 'Mujer con jersey de rombos junto a un lago' },
    prendas: ['cazadora-vaquera', 'jersey-de-rombos', 'vaquero-de-cinco-bolsillos', 'vestido-camisero-vaquero'],
  },
  {
    id: 'lluvia',
    titulo: 'Y si llueve',
    texto: 'Capas que se quitan y se ponen, capucha para los pequeños y una mochila que protege lo de dentro.',
    portada: { src: foto('1503919545889-aef636e10ad4', 1200, 1500), alt: 'Niño de espaldas con impermeable amarillo y mochila en el campo' },
    segunda: { src: foto('1544022613-e87ca75a784a', 900, 1100), alt: 'Persona con cazadora verde de campo y gorro negro' },
    prendas: ['impermeable-con-capucha', 'cazadora-de-campo', 'mochila-urbana', 'abrigo-de-pano-con-cinturon'],
  },
];
