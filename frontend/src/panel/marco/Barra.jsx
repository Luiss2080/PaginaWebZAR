import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePanel } from '../contexto';
import Icono from '../piezas/Icono';

export default function Barra({ actual, abrirMenu, abrirBuscador }) {
  const { raiz, contadores, avisosDe, accesoRapido, tiendaPublica } = usePanel();
  const [avisos, setAvisos] = useState(false);
  const pendientes = avisosDe.filter(([clave]) => contadores[clave] > 0);
  const total = pendientes.reduce((suma, [clave]) => suma + contadores[clave], 0);

  return (
    <header className="p-barra">
      <button type="button" className="p-icono-boton p-solo-movil" onClick={abrirMenu} aria-label="Abrir el menú" aria-controls="menu-panel"><Icono nombre="menu" /></button>
      <span className="p-cuadro p-solo-ancho"><Icono nombre={actual.icono} /></span>
      <div className="min-w-0 flex-1">
        <p className="p-corte text-lg font-semibold leading-tight">{actual.titulo}</p>
        <p className="p-corte hidden text-sm text-[color:var(--p-gris)] sm:block">{actual.detalle}</p>
      </div>
      <Reloj />
      <button type="button" onClick={abrirBuscador} className="p-solo-ancho flex h-[42px] items-center gap-3 bg-[color:var(--p-suave)] px-3.5 text-[color:var(--p-gris)] hover:text-[color:var(--p-tinta)]">
        <Icono nombre="buscar" /> Ir a… <kbd className="bg-[color:var(--p-carta)] px-2 py-0.5 text-[13px]">Ctrl K</kbd>
      </button>
      <button type="button" onClick={abrirBuscador} className="p-icono-boton p-solo-movil" aria-label="Buscar un módulo"><Icono nombre="buscar" /></button>
      {accesoRapido && <Link to={`${raiz}/${accesoRapido.ruta}`} className="p-boton p-solo-ancho"><Icono nombre="mas" /> {accesoRapido.texto}</Link>}
      <a href={tiendaPublica} className="p-icono-boton p-solo-ancho" aria-label="Ver la tienda" title="Ver la tienda"><Icono nombre="tienda" /></a>
      <div className="relative" onKeyDown={(e) => e.key === 'Escape' && setAvisos(false)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setAvisos(false)}>
        <button type="button" className="p-icono-boton" onClick={() => setAvisos((v) => !v)} aria-expanded={avisos} aria-label={`Avisos (${total})`}>
          <Icono nombre="campana" />{total > 0 && <span className="p-globo">{total > 99 ? '99+' : total}</span>}
        </button>
        {avisos && (
          <div className="absolute right-0 top-full mt-3 w-72 bg-[color:var(--p-carta)] p-2 shadow-[0_18px_50px_rgb(0_0_0/0.2)]" tabIndex={-1}>
            <p className="px-3 py-2 font-semibold">{total ? 'Por atender' : 'Todo al día'}</p>
            {!total && <p className="px-3 pb-3 text-[color:var(--p-gris)]">No hay nada pendiente.</p>}
            <Link to={`${raiz}/avisos`} onClick={() => setAvisos(false)} className="p-boton claro fino m-2 !flex">Abrir el centro de avisos</Link>
            {pendientes.map(([clave, texto, consulta]) => (
              <Link key={clave} to={`${raiz}/${clave}${consulta}`} onClick={() => setAvisos(false)} className="flex items-center justify-between gap-3 px-3 py-2.5 hover:bg-[color:var(--p-suave)]">{texto}<span className="p-cuenta">{contadores[clave]}</span></Link>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}

function Reloj() {
  const [ahora, setAhora] = useState(() => new Date());
  useEffect(() => {
    const reloj = setInterval(() => setAhora(new Date()), 20000);
    return () => clearInterval(reloj);
  }, []);
  return (
    <time className="hidden text-right text-sm leading-tight 2xl:block">
      <b className="block text-base font-semibold">{ahora.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</b>
      {ahora.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
    </time>
  );
}
