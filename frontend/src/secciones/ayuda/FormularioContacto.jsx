import { useState } from 'react';
import { motion } from 'framer-motion';
import { useCuenta } from '../../contextos/contextos';
import { TIENDA } from '../../datos/tienda';
import { apiActiva, enviarContacto } from '../../servicios/api';

const MOTIVOS = ['Una talla', 'Un pedido', 'Una devolución', 'Otra cosa'];

/** Con la API el mensaje llega al panel; sin ella se prepara en el correo de la persona. */
export default function FormularioContacto() {
  const { usuario } = useCuenta();
  const [persona, setPersona] = useState({ nombre: usuario?.nombre ?? '', email: usuario?.email ?? '' });
  const [enviado, setEnviado] = useState(false);
  const [motivo, setMotivo] = useState(MOTIVOS[0]);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const enviar = async (evento) => {
    evento.preventDefault();
    if (mensaje.trim().length < 10) {
      setError('Cuéntanos un poco más para poder ayudarte.');
      return;
    }
    setError('');
    if (apiActiva) {
      try {
        await enviarContacto({ ...persona, asunto: motivo, mensaje });
        setEnviado(true);
      } catch (fallo) { setError(fallo.message); }
      return;
    }
    const asunto = encodeURIComponent(`Consulta sobre: ${motivo.toLowerCase()}`);
    window.location.href = `mailto:${TIENDA.correo}?subject=${asunto}&body=${encodeURIComponent(mensaje.trim())}`;
  };

  if (enviado) {
    return (
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} role="status" className="py-10 text-center">
        <p className="font-titulo text-4xl">Mensaje recibido</p>
        <p className="mt-3 text-lg">Te responderemos a {persona.email}.</p>
        <button type="button" onClick={() => { setEnviado(false); setMensaje(''); }} className="enlace mt-6">Escribir otro</button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={enviar} noValidate>
      <fieldset>
        <legend className="text-lg">¿Sobre qué es?</legend>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {MOTIVOS.map((opcion) => (
            <button
              key={opcion}
              type="button"
              aria-pressed={motivo === opcion}
              onClick={() => setMotivo(opcion)}
              className="opcion"
            >
              {opcion}
            </button>
          ))}
        </div>
      </fieldset>
      {apiActiva && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[['nombre', 'Tu nombre', 'text', 'name'], ['email', 'Tu correo', 'email', 'email']].map(([clave, texto, tipo, auto]) => (
            <label key={clave} className="text-lg">{texto}<input required type={tipo} autoComplete={auto} value={persona[clave]} onChange={(e) => setPersona((previa) => ({ ...previa, [clave]: e.target.value }))} className="campo mt-2" /></label>
          ))}
        </div>
      )}
      <label htmlFor="mensaje" className="mt-6 block text-lg">Tu mensaje</label>
      <textarea
        id="mensaje"
        rows={5}
        value={mensaje}
        onChange={(evento) => setMensaje(evento.target.value)}
        aria-invalid={Boolean(error)}
        placeholder="Por ejemplo: mido 1,70 y dudo entre la M y la L del abrigo camel."
        className="campo mt-3"
      />
      {error && <p role="alert" className="mt-2">{error}</p>}
      <button type="submit" className="boton-primario mt-5 w-full">{apiActiva ? 'Enviar mensaje' : 'Abrir en mi correo'}</button>
      {!apiActiva && <p className="mt-3 text-[15px] text-gris-medio">Se abre tu programa de correo con el mensaje listo; lo envías tú.</p>}
    </form>
  );
}
