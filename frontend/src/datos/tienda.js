// Datos de la tienda en un solo lugar: marca, contacto y condiciones de compra.
// TODO antes de publicar: reemplazar el correo de ejemplo por el real.
export const TIENDA = {
  nombre: 'ZAR',
  lema: 'Moda online',
  correo: 'hola@zar.example',
  horario: 'Lunes a viernes, de 9:00 a 18:00',
  diasDevolucion: 30,
};

export const tituloPagina = (pagina) =>
  pagina ? `${pagina} — ${TIENDA.nombre}` : `${TIENDA.nombre} — ${TIENDA.lema}`;
