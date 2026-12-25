import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLectura, usePanel } from '../contexto';
import { dia, fecha } from '../formato';
import { Carga, Encabezado, Insignia, Vacio } from '../piezas/Basicas';
import Icono from '../piezas/Icono';

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

/** Días de la hoja del mes, de lunes a domingo, con los de relleno de los meses vecinos. */
function hojaDe(mes) {
  const [anio, numero] = mes.split('-').map(Number);
  const primero = new Date(anio, numero - 1, 1);
  const antes = (primero.getDay() + 6) % 7;
  const total = Math.ceil((antes + new Date(anio, numero, 0).getDate()) / 7) * 7;
  return Array.from({ length: total }, (_, i) => dia(antes - i, primero));
}

export default function Agenda() {
  const { raiz, modulos } = usePanel();
  const [mes, setMes] = useState(() => dia().slice(0, 7));
  const [elegido, setElegido] = useState(() => dia());
  const { datos, error, cargando } = useLectura(`agenda?mes=${mes}`);
  const mover = (cambio) => {
    const [anio, numero] = mes.split('-').map(Number);
    const nuevo = dia(0, new Date(anio, numero - 1 + cambio, 1));
    setMes(nuevo.slice(0, 7));
    setElegido(nuevo.slice(0, 7) === dia().slice(0, 7) ? dia() : nuevo);
  };
  if (error) return <Vacio titulo="No se pudo cargar la agenda">{error}</Vacio>;

  const eventos = datos?.eventos ?? [];
  const delDia = eventos.filter((e) => e.dia === elegido);
  const usados = ['tareas', 'reuniones', 'gastos', 'documentos', 'apartados', 'compras', 'cupones', 'anuncios'].filter((clave) => modulos[clave] && !modulos[clave].oculto);
  return (
    <>
      <Encabezado miga={[['Agenda']]} titulo="Agenda de" resalte={fecha(`${mes}-01`, { month: 'long', year: 'numeric' })} subtitulo="Reuniones, tareas, vencimientos y campañas." icono="calendario">
        <button type="button" className="p-boton" onClick={() => mover(-1)} aria-label="Mes anterior"><Icono nombre="izquierda" /></button>
        <button type="button" className="p-boton" onClick={() => { setMes(dia().slice(0, 7)); setElegido(dia()); }}>Hoy</button>
        <button type="button" className="p-boton" onClick={() => mover(1)} aria-label="Mes siguiente"><Icono nombre="derecha" /></button>
        {modulos.tareas.alta && <Link to={`${raiz}/tareas/nuevo?vence=${elegido}`} className="p-boton fuerte"><Icono nombre="mas" />Nueva tarea</Link>}
      </Encabezado>
      {!datos ? <Carga alto={560} /> : (
        <div className={`p-dos transition-opacity ${cargando ? 'opacity-60' : ''}`}>
          <section className="p-carta">
            <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">{usados.map((clave) => <li key={clave} className="flex items-center gap-2"><i className={`p-punto e-${clave}`} />{modulos[clave].titulo}</li>)}</ul>
            <div className="p-mes">
              {DIAS.map((d) => <span key={d} className="p-mes-dia"><abbr title={d} className="no-underline">{d.slice(0, 3)}</abbr></span>)}
              {hojaDe(mes).map((d) => {
                const suyos = eventos.filter((e) => e.dia === d);
                return (
                  <button key={d} type="button" aria-pressed={d === elegido} aria-label={`${fecha(d, { day: 'numeric', month: 'long' })}, ${suyos.length} ${suyos.length === 1 ? 'aviso' : 'avisos'}`} className={`p-celda ${d.slice(0, 7) === mes ? '' : 'fuera'} ${d === datos.hoy ? 'hoy' : ''}`} onClick={() => setElegido(d)}>
                    <b>{Number(d.slice(8))}</b>
                    {suyos.slice(0, 3).map((e) => <span key={e.modulo + e.id + e.titulo} className={`p-evento e-${e.modulo}`}>{e.titulo}</span>)}
                    {suyos.length > 3 && <small>{suyos.length - 3} más</small>}
                  </button>
                );
              })}
            </div>
          </section>
          <aside className="p-carta" aria-live="polite">
            <h2 className="mb-4 first-letter:uppercase">{fecha(elegido, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
            {!delDia.length && <p className="text-[color:var(--p-gris)]">No hay nada para este día.</p>}
            <ul className="grid gap-2">
              {delDia.map((e) => (
                <li key={e.modulo + e.id + e.titulo}>
                  <Link to={`${raiz}/${e.modulo}/${e.id}`} className="flex items-center gap-3 bg-[color:var(--p-suave)] p-3 hover:bg-[color:var(--p-borde)]">
                    <span className="p-cuadro"><Icono nombre={modulos[e.modulo].icono} tamano={18} /></span>
                    <span className="min-w-0 flex-1"><b className="block font-semibold">{e.titulo}</b><small className="text-[color:var(--p-gris)]">{modulos[e.modulo].titulo}</small></span>
                    {e.estado && <Insignia estado={e.estado} />}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}
    </>
  );
}
