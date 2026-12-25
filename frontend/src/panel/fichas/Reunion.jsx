import { useState } from 'react';
import { usePanel } from '../contexto';
import { fecha } from '../formato';
import { Enlaces } from './Operacion';
import Formulario from '../piezas/Formulario';
import Icono from '../piezas/Icono';

const ACUERDO = [{ clave: 'titulo', titulo: 'Qué se acordó', obligatorio: true, maximo: 160, ancho: true }, { clave: 'responsable_id', titulo: 'Responsable', tipo: 'lista', origen: 'equipo' }, { clave: 'vence', titulo: 'Para cuándo', tipo: 'fecha' }];
const ACTA = [{ clave: 'acta', titulo: 'Acta', tipo: 'largo', obligatorio: true, ancho: true, ayuda: 'Después de cerrarla ya no se puede cambiar.' }];

/** Temas, asistencia, acuerdos y acta de una reunión. */
export default function FichaReunion({ registro, relacionados: { equipo, acuerdos }, accion, enviar }) {
  const { modulos, confirmar } = usePanel();
  const abierta = registro.estado === 'programada' && !modulos.reuniones.soloLectura;
  const temas = (registro.temas ?? '').split('\n').filter((t) => t.trim());
  const cancelar = async () => {
    const motivo = await confirmar({ titulo: 'Suspender la reunión', motivo: 'Motivo', boton: 'Suspender', peligro: true });
    if (motivo) accion('cancelar', { motivo }, 'Reunión suspendida');
  };
  return (
    <>
      <section className="p-carta">
        <h2 className="mb-3">Temas</h2>
        {temas.length ? <ul className="grid gap-2">{temas.map((t, i) => <li key={i} className="bg-[color:var(--p-suave)] px-4 py-2.5">{t}</li>)}</ul> : <p className="text-[color:var(--p-gris)]">Sin temas cargados.</p>}
        {registro.estado === 'suspendida' && <p className="mt-4 bg-[color:var(--p-mal-suave)] p-4 text-[color:var(--p-mal)]">Suspendida. {registro.motivo}</p>}
        {abierta && <button type="button" className="p-boton claro p-no-imprime mt-5" onClick={cancelar}>Suspender</button>}
      </section>
      {registro.acta && <section className="p-carta"><h2 className="mb-3">Acta</h2><p className="whitespace-pre-line text-lg">{registro.acta}</p></section>}
      <Asistencia key={equipo.map((p) => p.presente).join()} equipo={equipo} abierta={abierta} guardar={(presentes) => accion('asistencia', { presentes }, 'Asistencia guardada')} />
      <Enlaces titulo="Acuerdos" clave="tareas" filas={acuerdos} texto="titulo" debajo={(a) => [a.responsable ?? 'Sin responsable', a.vence && `para el ${fecha(a.vence)}`].filter(Boolean).join(', ')} vacio="Todavía no hay acuerdos." />
      {abierta && <Formulario key={`a${acuerdos.length}`} titulo="Añadir un acuerdo" boton="Añadir" campos={ACUERDO} inicial={{}} guardar={(v) => enviar('acuerdo', v, 'Acuerdo cargado como tarea')} />}
      {abierta && <Formulario titulo="Cerrar la reunión" boton="Guardar el acta y cerrar" campos={ACTA} inicial={{}} guardar={(v) => enviar('cerrar', v, 'Reunión cerrada')} />}
    </>
  );
}

function Asistencia({ equipo, abierta, guardar }) {
  const [presentes, setPresentes] = useState(() => equipo.filter((p) => p.presente).map((p) => p.id));
  const alternar = (id) => setPresentes((previos) => (previos.includes(id) ? previos.filter((p) => p !== id) : [...previos, id]));
  const cambio = equipo.some((p) => Boolean(p.presente) !== presentes.includes(p.id));
  return (
    <section className="p-carta">
      <h2 className="mb-3">Asistencia</h2>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Quiénes asistieron">
        {equipo.map((p) => { const vino = presentes.includes(p.id); return <button key={p.id} type="button" disabled={!abierta} aria-pressed={vino} onClick={() => alternar(p.id)} className="p-pestana !bg-[color:var(--p-suave)] aria-pressed:!bg-[color:var(--p-marca)]">{vino && <Icono nombre="bien" tamano={16} />}{p.nombre}</button>; })}
      </div>
      {abierta && <button type="button" className="p-boton p-no-imprime mt-5" disabled={!cambio} onClick={() => guardar(presentes)}>Guardar asistencia</button>}
    </section>
  );
}
