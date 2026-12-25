import { useState } from 'react';
import { useLectura, usePanel } from '../contexto';
import { Carga, Encabezado, Vacio } from '../piezas/Basicas';
import Icono from '../piezas/Icono';
import Interruptor from '../piezas/Interruptor';

/** Qué ve y qué cambia el rol encargado, módulo por módulo. */
export default function Permisos() {
  const { datos, error, recargar } = useLectura('permisos');
  return (
    <>
      <Encabezado miga={[['Administración'], ['Permisos']]} titulo="Permisos del" resalte="encargado" subtitulo="Administración accede a todo. Equipo, permisos, balance, auditoría y ajustes son solo suyos." icono="candado" />
      {error ? <Vacio titulo="No disponible">{error}</Vacio> : datos ? <Matriz inicial={datos} recargar={recargar} /> : <Carga alto={520} />}
    </>
  );
}

function Matriz({ inicial, recargar }) {
  const { secciones, pedir, avisar } = usePanel();
  const [permisos, setPermisos] = useState(() => Object.fromEntries(inicial.map((p) => [p.modulo, p])));
  const [ocupado, setOcupado] = useState(false);
  const poner = (modulo, cambio) => setPermisos((previos) => ({ ...previos, [modulo]: { ...previos[modulo], ...cambio } }));
  const cambios = inicial.filter((p) => p.ver !== permisos[p.modulo].ver || p.editar !== permisos[p.modulo].editar).length;
  const guardar = async () => {
    setOcupado(true);
    try {
      await pedir('permisos', { permisos: Object.values(permisos) });
      avisar('Permisos guardados');
      recargar();
    } catch (fallo) { avisar(fallo.message, 'mal'); }
    setOcupado(false);
  };
  const grupos = secciones.map((s) => ({ ...s, items: s.items.filter((i) => permisos[i.clave]) })).filter((s) => s.items.length);
  return (
    <>
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
        {grupos.map((grupo) => (
          <section key={grupo.titulo} className="p-carta">
            <div className="mb-3 flex items-end justify-between gap-3"><h2>{grupo.titulo}</h2><p className="flex text-sm text-[color:var(--p-gris)]"><span className="w-[76px] text-center">Ver</span><span className="w-[76px] text-center">Cambiar</span></p></div>
            <ul>
              {grupo.items.map((i) => {
                const p = permisos[i.clave];
                return (
                  <li key={i.clave} className="flex items-center gap-3 border-t border-[color:var(--p-borde)] py-2">
                    <span className="p-cuadro suave p-solo-ancho"><Icono nombre={i.icono} tamano={18} /></span>
                    <span className="min-w-0 flex-1"><b className="block font-semibold">{i.titulo}</b><small className="p-corte block text-[color:var(--p-gris)]">{i.detalle}</small></span>
                    <span className="grid w-16 flex-none justify-items-center"><Interruptor etiqueta={`Ver ${i.titulo}`} valor={p.ver} poner={(ver) => poner(i.clave, { ver, editar: ver })} /></span>
                    <span className="grid w-16 flex-none justify-items-center">{i.soloVer ? <span aria-hidden="true">–</span> : <Interruptor etiqueta={`Cambiar ${i.titulo}`} valor={p.editar} disabled={!p.ver} poner={(editar) => poner(i.clave, { editar })} />}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <div className="p-carta sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 !py-3 shadow-[0_6px_24px_rgb(0_0_0/0.12)]">
        <p aria-live="polite">{cambios ? `${cambios} ${cambios === 1 ? 'módulo cambió' : 'módulos cambiaron'}` : 'Sin cambios por guardar'}</p>
        <button type="button" className="p-boton" disabled={!cambios || ocupado} onClick={guardar}>{ocupado ? 'Guardando…' : 'Guardar permisos'}</button>
      </div>
    </>
  );
}
