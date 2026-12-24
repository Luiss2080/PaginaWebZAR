// Consejos generales de cuidado. La etiqueta de cada prenda siempre manda.
export const TEJIDOS_CUIDADO = [
  { id: 'algodon', nombre: 'Algodón', agua: '30 o 40 °C', secado: 'Al aire o secadora suave', plancha: 'Caliente, algo húmedo' },
  { id: 'lana', nombre: 'Lana', agua: 'Fría, a mano o programa lana', secado: 'En plano, lejos del calor', plancha: 'Vapor, sin apoyar' },
  { id: 'denim', nombre: 'Denim', agua: 'Fría y del revés', secado: 'Colgado, sin secadora', plancha: 'Media, del revés' },
  { id: 'piel', nombre: 'Piel', agua: 'Nunca en lavadora', secado: 'A la sombra', plancha: 'No planchar' },
  { id: 'viscosa', nombre: 'Viscosa', agua: 'Fría, ciclo corto', secado: 'En percha', plancha: 'Baja, con un paño' },
];

export const PROBLEMAS = [
  {
    id: 'grasa',
    nombre: 'Mancha de grasa',
    pasos: ['Quita el exceso con papel, sin frotar.', 'Cubre con talco o maicena y espera media hora.', 'Cepilla, aplica una gota de jabón neutro y aclara.'],
    piel: ['Quita el exceso con un paño seco.', 'Cubre con talco toda la noche y retíralo con un cepillo suave.', 'Si queda marca, llévala a un especialista: el agua la fija.'],
  },
  {
    id: 'vino',
    nombre: 'Vino o café',
    pasos: ['Absorbe enseguida con un paño blanco, a toques.', 'Pasa agua fría por el revés de la mancha.', 'Aplica jabón neutro diluido y lava como siempre.'],
    piel: ['Absorbe a toques con un paño seco.', 'Pasa otro paño apenas húmedo y seca a la sombra.', 'Aplica crema incolora cuando esté seca del todo.'],
  },
  {
    id: 'bolitas',
    nombre: 'Bolitas',
    pasos: ['Extiende la prenda sobre una superficie plana.', 'Pasa un quitapelusas sin apretar.', 'La próxima vez, lávala del revés y con menos carga.'],
    piel: ['La piel no hace bolitas: revisa el forro.', 'Si es el forro, usa un quitapelusas sin apretar.', 'Guárdala en una percha ancha.'],
  },
  {
    id: 'encogida',
    nombre: 'Ha encogido',
    pasos: ['Remójala media hora en agua templada con acondicionador.', 'Presiona para sacar el agua, sin retorcer.', 'Estírala poco a poco sobre una toalla y sécala en plano.'],
    piel: ['No la mojes de nuevo.', 'Póntela un rato: cede con el calor del cuerpo.', 'Aplica crema nutritiva y repite varios días.'],
  },
  {
    id: 'arrugas',
    nombre: 'Muchas arrugas',
    pasos: ['Cuélgala en el baño mientras te duchas.', 'Estira las costuras con la mano.', 'Si hace falta, plancha a la temperatura de su tejido.'],
    piel: ['Cuélgala en una percha ancha unos días.', 'No uses plancha ni secador.', 'La crema nutritiva ayuda a que se asiente.'],
  },
];

export const pasosPara = (problema, tejido) => (tejido === 'piel' ? problema.piel : problema.pasos);
