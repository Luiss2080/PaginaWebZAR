import { useEffect, useState } from 'react';
import { enlaceWhatsapp, TELEFONO_VISIBLE } from '../../utils/whatsapp';
import LogoWhatsapp from './LogoWhatsapp';
import Ventana, { Burbuja, Escribiendo, Redactar } from './Ventana';

const CONSULTAS = [
  ['Una prenda o su talla', 'Hola, quiero consultar por una prenda: '],
  ['Mi pedido', 'Hola, quiero consultar por mi pedido número '],
  ['Una devolución', 'Hola, quiero devolver una prenda del pedido número '],
  ['Un regalo', 'Hola, busco un regalo para '],
  ['Otra cosa', 'Hola, tengo una consulta: '],
];

/** Prepara el mensaje; WhatsApp se abre con el texto y lo envía la persona. */
export default function VentanaWhatsapp({ borrador, setBorrador, alCerrar }) {
  const [escribiendo, setEscribiendo] = useState(true);
  useEffect(() => {
    const espera = setTimeout(() => setEscribiendo(false), 700);
    return () => clearTimeout(espera);
  }, []);

  const enviar = (texto) => {
    window.open(enlaceWhatsapp(texto), '_blank', 'noopener,noreferrer');
    setBorrador('');
    alCerrar();
  };

  return (
    <Ventana
      nombre="WhatsApp"
      detalle={escribiendo ? 'escribiendo…' : `ZAR, ${TELEFONO_VISIBLE}`}
      lado="derecha"
      alCerrar={alCerrar}
      avatar={<span className="flex h-11 w-11 items-center justify-center bg-whatsapp text-blanco"><LogoWhatsapp className="h-7 w-7" /></span>}
      pie={<Redactar valor={borrador} alCambiar={setBorrador} alEnviar={enviar} etiqueta="Escribe tu mensaje" boton="Abrir WhatsApp con este mensaje" verde />}
    >
      <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain bg-gris p-4">
        {escribiendo ? <Escribiendo /> : (
          <>
            <Burbuja>Hola, ¿sobre qué quieres consultar? Elige un tema y completa el mensaje.</Burbuja>
            <div className="grid gap-2">
              {CONSULTAS.map(([titulo, mensaje]) => (
                <button
                  key={titulo}
                  type="button"
                  aria-pressed={borrador === mensaje}
                  onClick={(evento) => {
                    setBorrador(mensaje);
                    evento.currentTarget.closest('[role=dialog]').querySelector('input').focus();
                  }}
                  className="opcion !min-h-12"
                >
                  {titulo}
                </button>
              ))}
            </div>
            {borrador.trim() && (
              <Burbuja className="ml-auto !bg-[#dcf1e2]">
                {borrador}
                <span className="mt-1 block text-right text-xs text-gris-medio">Así llega a WhatsApp</span>
              </Burbuja>
            )}
          </>
        )}
      </div>
    </Ventana>
  );
}
