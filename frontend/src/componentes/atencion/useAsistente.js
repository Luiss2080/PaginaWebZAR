import { useCallback, useEffect, useRef, useState } from 'react';
import { SALUDO } from '../../datos/asistente';
import { obtenerProductos } from '../../servicios/api';
import { interpretar, responder } from '../../utils/asistente';

let siguienteId = 1;
const crear = (de, contenido) => ({ id: siguienteId++, de, ...contenido });
const inicio = () => [crear('vera', SALUDO)];
const ESPERA_MS = 700;

/** Conversación con el asistente; el catálogo se pide solo cuando hace falta. */
export function useAsistente() {
  const [mensajes, setMensajes] = useState(inicio);
  const [escribiendo, setEscribiendo] = useState(false);
  const turno = useRef(0);

  useEffect(() => () => { turno.current += 1; }, []);

  const enviar = useCallback(async (texto) => {
    const limpio = texto.trim();
    if (!limpio) return;
    turno.current += 1;
    const propio = turno.current;
    setMensajes((previos) => [...previos, crear('yo', { texto: limpio })]);
    setEscribiendo(true);
    const intencion = interpretar(limpio);
    const [productos] = await Promise.all([
      intencion.tipo === 'prendas' ? obtenerProductos().catch(() => null) : null,
      new Promise((listo) => { setTimeout(listo, ESPERA_MS); }),
    ]);
    // Si se reinició la charla mientras tanto, esta respuesta ya no corresponde.
    if (turno.current !== propio) return;
    setEscribiendo(false);
    setMensajes((previos) => [...previos, crear('vera', responder(intencion, productos))]);
  }, []);

  const reiniciar = useCallback(() => {
    turno.current += 1;
    setEscribiendo(false);
    setMensajes(inicio());
  }, []);

  return { mensajes, escribiendo, enviar, reiniciar };
}
