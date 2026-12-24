export const ZONAS = [
  { valor: 'superior', nombre: 'Partes de arriba' },
  { valor: 'inferior', nombre: 'Pantalones y faldas' },
  { valor: 'entera', nombre: 'Vestidos y conjuntos' },
];

export const nombreZona = (valor) => ZONAS.find((zona) => zona.valor === valor)?.nombre ?? '';
