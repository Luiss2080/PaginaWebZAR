import { useState } from 'react';
import { apiActiva, suscribir } from '../../servicios/api';

/** Suscripción al boletín. Sin servidor no se ofrece: no habría dónde guardarla. */
export default function Boletin() {
  const [correo, setCorreo] = useState('');
  const [estado, setEstado] = useState({ texto: '', listo: false });
  if (!apiActiva) return null;
  const enviar = async (evento) => {
    evento.preventDefault();
    try {
      await suscribir(correo);
      setEstado({ texto: 'Listo. Te avisaremos de cada colección.', listo: true });
      setCorreo('');
    } catch (error) { setEstado({ texto: error.message, listo: false }); }
  };
  return (
    <form onSubmit={enviar} className="mt-10 max-w-md">
      <label htmlFor="boletin" className="text-lg">Recibe las novedades en tu correo</label>
      <div className="mt-3 flex"><input id="boletin" type="email" required autoComplete="email" value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="tu@correo.com" className="min-h-12 min-w-0 flex-1 bg-blanco/10 px-4 text-blanco outline-none placeholder:text-blanco/60 focus:bg-blanco/20" /><button type="submit" className="min-h-12 bg-blanco px-6 font-medium text-tinta transition-colors hover:bg-arena">Suscribirme</button></div>
      <p role="status" className="mt-2 min-h-6 text-blanco/80">{estado.texto}</p>
    </form>
  );
}
