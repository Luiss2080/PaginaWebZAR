import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { NOMBRE_ASISTENTE } from '../../datos/asistente';
import { formatearPrecio } from '../../utils/formato';
import { abrirWhatsapp } from '../../utils/whatsapp';
import Ventana, { Burbuja, Escribiendo, Redactar } from './Ventana';

export default function VentanaAsistente({ charla, alCerrar }) {
  const { mensajes, escribiendo, enviar, reiniciar } = charla;
  const [texto, setTexto] = useState('');
  const zona = useRef(null);

  // Muestra lo último desde su comienzo, para leer la respuesta sin subir.
  useEffect(() => {
    const ultimo = zona.current?.lastElementChild;
    if (ultimo) zona.current.scrollTo({ top: ultimo.offsetTop - 16, behavior: 'smooth' });
  }, [mensajes, escribiendo]);

  const mandar = (consulta) => {
    if (escribiendo) return;
    setTexto('');
    enviar(consulta);
  };
  // En móvil la ventana tapa la página: al abrir un enlace se cierra.
  const alNavegar = () => {
    if (!window.matchMedia('(min-width: 640px)').matches) alCerrar();
  };

  return (
    <Ventana
      nombre={NOMBRE_ASISTENTE}
      detalle={escribiendo ? 'escribiendo…' : 'Asistente de ZAR'}
      lado="izquierda"
      alCerrar={alCerrar}
      avatar={
        <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center bg-tinta font-titulo text-2xl text-blanco">V</span>
      }
      acciones={
        <button type="button" onClick={reiniciar} aria-label="Empezar de nuevo" title="Empezar de nuevo" className="p-2 transition-transform duration-300 hover:-rotate-90">
          <RotateCcw size={18} strokeWidth={1.6} />
        </button>
      }
      pie={<Redactar valor={texto} alCambiar={setTexto} alEnviar={mandar} etiqueta="Escribe tu consulta" boton="Enviar" />}
    >
      <div ref={zona} aria-live="polite" className="relative flex-1 space-y-3 overflow-y-auto overscroll-contain bg-gris p-4">
        {mensajes.map((mensaje, indice) => (
          <Mensaje
            key={mensaje.id}
            mensaje={mensaje}
            ultimo={indice === mensajes.length - 1 && !escribiendo}
            alElegir={mandar}
            alNavegar={alNavegar}
          />
        ))}
        {escribiendo && <Escribiendo />}
      </div>
    </Ventana>
  );
}

function Mensaje({ mensaje, ultimo, alElegir, alNavegar }) {
  const { de, texto, prendas = [], enlaces = [], opciones = [], whatsapp } = mensaje;
  if (de === 'yo') return <Burbuja mia>{texto}</Burbuja>;

  return (
    <div className="space-y-2">
      <Burbuja>{texto}</Burbuja>
      {prendas.map((prenda, indice) => (
        <Burbuja key={prenda.id} orden={indice + 1} className="!w-full !max-w-none !p-0">
          <Link to={`/producto/${prenda.id}`} onClick={alNavegar} className="group flex items-center gap-4 pr-4">
            <img src={prenda.imagenes[0]} alt="" className="h-20 w-16 flex-none object-cover" />
            <span className="leading-snug">
              <span className="underline-offset-4 group-hover:underline">{prenda.nombre}</span>
              <span className={`mt-1 block font-medium ${prenda.precioAnterior ? 'text-vino' : ''}`}>{formatearPrecio(prenda.precio)}</span>
            </span>
          </Link>
        </Burbuja>
      ))}
      {enlaces.length > 0 && (
        <p className="flex flex-wrap gap-x-5 gap-y-1 py-1">
          {enlaces.map(([ruta, rotulo]) => (
            <Link key={ruta} to={ruta} onClick={alNavegar} className="enlace">{rotulo}</Link>
          ))}
        </p>
      )}
      {whatsapp && (
        <button type="button" onClick={() => abrirWhatsapp(whatsapp)} className="boton-secundario w-full bg-blanco !min-h-11 !py-2">
          Seguir por WhatsApp
        </button>
      )}
      {ultimo && opciones.length > 0 && (
        <div className="grid grid-cols-2 gap-2 pt-1">
          {opciones.map((opcion) => (
            <button key={opcion} type="button" onClick={() => alElegir(opcion)} className="opcion !px-2 leading-tight last:odd:col-span-2">
              {opcion}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
