/** Único número de atención por WhatsApp. */
export const TELEFONO_WHATSAPP = '59175522261';
export const TELEFONO_VISIBLE = '+591 75522261';

export const enlaceWhatsapp = (mensaje) =>
  `https://api.whatsapp.com/send?phone=${TELEFONO_WHATSAPP}&text=${encodeURIComponent(String(mensaje ?? '').trim())}`;

// Cualquier pantalla puede abrir la atención sin conocer sus componentes.
const avisar = (nombre, detail) => window.dispatchEvent(new CustomEvent(nombre, { detail }));
export const abrirWhatsapp = (mensaje = '') => avisar('zar:whatsapp', { mensaje });
export const abrirAsistente = () => avisar('zar:asistente');
