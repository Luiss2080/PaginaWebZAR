import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePanel } from '../contexto';
import { Dialogo } from '../piezas/Basicas';
import Icono from '../piezas/Icono';

const plano = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Ctrl+K: ir a un módulo o buscar el texto dentro de los más usados. */
export default function Buscador({ cerrar }) {
  const { raiz, secciones, buscarEn } = usePanel();
  const navegar = useNavigate();
  const [texto, setTexto] = useState('');
  const [marcado, setMarcado] = useState(0);
  const q = texto.trim();
  const modulos = secciones.flatMap((s) => s.items.map((i) => ({ ...i, grupo: s.titulo, ruta: i.clave === 'inicio' ? '' : i.clave })))
    .filter((i) => plano(`${i.titulo} ${i.grupo}`).includes(plano(q)));
  const dentro = q.length > 1 ? buscarEn.map(([clave, nombre, icono]) => ({ clave: `q-${clave}`, titulo: `Buscar «${q}» en ${nombre}`, icono, ruta: `${clave}?q=${encodeURIComponent(q)}` })) : [];
  const opciones = [...modulos, ...dentro];
  const ir = (opcion) => { if (opcion) { navegar(`${raiz}/${opcion.ruta}`); cerrar(); } };
  const teclas = (evento) => {
    if (evento.key === 'Enter') { evento.preventDefault(); ir(opciones[marcado]); }
    const cambio = { ArrowDown: 1, ArrowUp: -1 }[evento.key];
    if (cambio && opciones.length) { evento.preventDefault(); setMarcado((n) => (n + cambio + opciones.length) % opciones.length); }
  };
  return (
    <Dialogo titulo="Ir a un módulo" alCerrar={cerrar}>
      <input autoFocus className="p-campo" value={texto} onChange={(e) => { setTexto(e.target.value); setMarcado(0); }} onKeyDown={teclas} placeholder="Pedidos, cupones, un nombre…" aria-label="Módulo o texto" />
      <ul className="mt-3 max-h-[52vh] overflow-y-auto">
        {opciones.map((opcion, indice) => (
          <li key={opcion.clave}>
            <button type="button" onClick={() => ir(opcion)} onPointerEnter={() => setMarcado(indice)} className={`flex w-full items-center gap-3 px-3 py-2.5 text-left ${indice === marcado ? 'bg-[color:var(--p-suave)]' : ''}`}>
              <span className="p-cuadro suave"><Icono nombre={opcion.icono} /></span><span className="min-w-0 flex-1">{opcion.titulo}</span>{opcion.grupo && <small className="text-[color:var(--p-gris)]">{opcion.grupo}</small>}
            </button>
          </li>
        ))}
        {!opciones.length && <li className="px-3 py-6 text-center text-[color:var(--p-gris)]">No hay módulos con ese nombre.</li>}
      </ul>
    </Dialogo>
  );
}
