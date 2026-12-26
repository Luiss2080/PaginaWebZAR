import { Link } from 'react-router-dom';
import { usePanel } from '../contexto';
import { dinero, fecha } from '../formato';
import { PRIORIDADES } from '../gestion';
import Icono from '../piezas/Icono';

/** Meta del mes, próximas tareas y comunicados, en el inicio. */
export default function Dia({ dia, recargar }) {
  const { raiz, yo, modulos, pedir, avisar, refrescar } = usePanel();
  const avance = dia.meta ? Math.round((dia.vendido / dia.meta) * 100) : 0;
  const terminar = async (tarea) => {
    try {
      await pedir(`tareas/${tarea.id}/estado`, { estado: 'hecha' });
      avisar('Tarea terminada');
      recargar();
      refrescar();
    } catch (fallo) { avisar(fallo.message, 'mal'); }
  };
  return (
    <div className="p-tres">
      <section className="p-carta p-meta">
        <h2>Meta del mes</h2>
        <p className="p-meta-cifra">{dinero(dia.vendido)}</p>
        {dia.meta ? (
          <>
            <div className="p-meta-barra" role="progressbar" aria-valuenow={Math.min(100, avance)} aria-valuemin={0} aria-valuemax={100} aria-label="Avance de la meta"><i className="p-crece" style={{ width: `${Math.min(100, avance)}%` }} /></div>
            <p>{avance >= 100 ? `Meta de ${dinero(dia.meta)} cumplida` : `${avance} % de ${dinero(dia.meta)}`}</p>
          </>
        ) : <p>{yo.rol === 'admin' ? <Link to={`${raiz}/ajustes`} className="underline underline-offset-4">Definir la meta mensual</Link> : 'Todavía no hay una meta definida.'}</p>}
      </section>
      {!modulos.tareas.oculto && (
        <section className="p-carta">
          <div className="mb-2 flex items-center justify-between gap-3"><h2>Próximas tareas</h2><Link to={`${raiz}/tareas`} className="flex-none underline underline-offset-4">Ver todas</Link></div>
          {!dia.tareas.length && <p className="text-[color:var(--p-gris)]">No queda ninguna pendiente.</p>}
          <ul>
            {dia.tareas.map((t) => (
              <li key={t.id} className="flex items-center gap-3 py-1.5">
                {!modulos.tareas.soloLectura && <button type="button" className="p-hecha" onClick={() => terminar(t)} aria-label={`Terminar: ${t.titulo}`} title="Marcar como hecha"><Icono nombre="bien" tamano={16} /></button>}
                <Link to={`${raiz}/tareas/${t.id}`} className="min-w-0 flex-1 hover:underline"><span className="p-corte block">{t.titulo}</span><small className={t.vence && t.vence < dia.hoy ? 'text-[color:var(--p-mal)]' : 'text-[color:var(--p-gris)]'}>{[t.vence && (t.vence < dia.hoy ? `Venció el ${fecha(t.vence)}` : t.vence === dia.hoy ? 'Vence hoy' : `Vence el ${fecha(t.vence)}`), `Prioridad ${PRIORIDADES[t.prioridad].toLowerCase()}`].filter(Boolean).join(', ')}</small></Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {!modulos.comunicados.oculto && (
        <section className="p-carta">
          <div className="mb-2 flex items-center justify-between gap-3"><h2>Comunicados</h2><Link to={`${raiz}/comunicados`} className="flex-none underline underline-offset-4">Ver todos</Link></div>
          {!dia.comunicados.length && <p className="text-[color:var(--p-gris)]">No hay comunicados.</p>}
          <ul className="grid gap-3">{dia.comunicados.map((n) => <li key={n.id}><Link to={`${raiz}/comunicados/${n.id}`} className="block hover:underline"><b className="font-semibold">{n.titulo}</b></Link><p className="line-clamp-2">{n.texto}</p><small className="text-[color:var(--p-gris)]">{n.persona}, {fecha(n.fecha)}</small></li>)}</ul>
        </section>
      )}
      {(dia.reunion || !modulos.caja.oculto) && (
        <section className="p-carta grid content-start gap-4">
          {!modulos.caja.oculto && (
            <div><h2 className="mb-2">Caja</h2><p className="mb-2">{dia.caja ? `Abierta por ${dia.caja.persona}` : 'Está cerrada: el efectivo de hoy no se está contando.'}</p><Link className="underline underline-offset-4" to={`${raiz}/caja/${dia.caja ? dia.caja.id : 'nuevo'}`}>{dia.caja ? 'Ver el turno' : 'Abrir la caja'}</Link></div>
          )}
          {dia.reunion && <div><h2 className="mb-2">Próxima reunión</h2><Link className="font-semibold hover:underline" to={`${raiz}/reuniones/${dia.reunion.id}`}>{dia.reunion.titulo}</Link><p className="text-[color:var(--p-gris)]">{fecha(dia.reunion.dia)} a las {dia.reunion.hora}{dia.reunion.lugar && `, ${dia.reunion.lugar}`}</p></div>}
        </section>
      )}
    </div>
  );
}
