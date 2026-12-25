/** Único número de atención por WhatsApp. */
export const TELEFONO_WHATSAPP = '59175522261';
export const TELEFONO_VISIBLE = '+591 75522261';

export const enlaceWhatsapp = (mensaje) =>
  `https://api.whatsapp.com/send?phone=${TELEFONO_WHATSAPP}&text=${encodeURIComponent(String(mensaje ?? '').trim())}`;

/** Conversación con un cliente. Un número español de 9 cifras lleva su prefijo. */
export function escribirA(telefono, texto) {
  const cifras = String(telefono).replace(/\D/g, '');
  return `https://wa.me/${/^[6-9]\d{8}$/.test(cifras) ? `34${cifras}` : cifras}?text=${encodeURIComponent(texto)}`;
}

// Cualquier pantalla puede abrir la atención sin conocer sus componentes.
const avisar = (nombre, detail) => window.dispatchEvent(new CustomEvent(nombre, { detail }));
export const abrirWhatsapp = (mensaje = '') => avisar('zar:whatsapp', { mensaje });
export const abrirAsistente = () => avisar('zar:asistente');
