/** Minúsculas y sin tildes, para comparar lo que escribe una persona con el catálogo. */
export const normalizar = (texto) =>
  String(texto ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
