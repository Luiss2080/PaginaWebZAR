import { useState } from 'react';
import { TIENDA } from '../../datos/tienda';

const MOTIVOS = ['Una talla', 'Un pedido', 'Una devolución', 'Otra cosa'];

/** No hay servidor de correo: el formulario prepara el mensaje y lo abre en el correo de la persona. */
export default function FormularioContacto() {
  const [motivo, setMotivo] = useState(MOTIVOS[0]);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const enviar = (evento) => {
    evento.preventDefault();
    if (mensaje.trim().length < 10) {
      setError('Cuéntanos un poco más para poder ayudarte.');
      return;
    }
    setError('');
    const asunto = encodeURIComponent(`Consulta sobre: ${motivo.toLowerCase()}`);
    window.location.href = `mailto:${TIENDA.correo}?subject=${asunto}&body=${encodeURIComponent(mensaje.trim())}`;
  };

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
              className="opcion bg-blanco"
            >
              {opcion}
            </button>
          ))}
        </div>
      </fieldset>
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
      <button type="submit" className="boton-primario mt-5 w-full">Abrir en mi correo</button>
      <p className="mt-3 text-[15px] text-gris-medio">
        Se abre tu programa de correo con el mensaje listo; lo envías tú.
      </p>
    </form>
  );
}
