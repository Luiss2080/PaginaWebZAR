import { useState } from 'react';
import { Link } from 'react-router-dom';
import { pares } from '../campos';
import { usePanel } from '../contexto';
import { ETIQUETAS } from '../modulos';
import { Enlaces } from './Operacion';
import { dinero, fecha } from '../formato';
import { Insignia, Valor } from '../piezas/Basicas';

export function TablaPedidos({ pedidos, vacio, ruta = 'pedidos' }) {
  const { raiz } = usePanel();
  if (!pedidos.length) return <p className="text-[color:var(--p-gris)]">{vacio}</p>;
  return (
    <table className="p-tabla fichas"><thead><tr><th>Pedido</th><th>Fecha</th><th>Estado</th><th className="num">Total</th></tr></thead>
      <tbody>{pedidos.map((p) => <tr key={p.id}><td><Link className="font-semibold hover:underline" to={`${raiz}/${ruta}/${p.id}`}>{p.numero}</Link></td><td data-titulo="Fecha">{fecha(p.fecha)}</td><td data-titulo="Estado"><Insignia estado={p.estado} /></td><td data-titulo="Total" className="num">{dinero(p.total)}</td></tr>)}</tbody>
    </table>
  );
}

export function FichaCliente({ registro, relacionados: { pedidos, resenas, apartados }, accion }) {
  const { raiz } = usePanel();
  const anotar = (cambio, aviso) => accion('nota', { nota_interna: registro.nota_interna, etiqueta: registro.etiqueta, ...cambio }, aviso);
  return (
    <>
      <section className="p-carta overflow-x-auto"><h2 className="mb-4">Pedidos</h2><TablaPedidos pedidos={pedidos} vacio="Todavía no ha comprado." /></section>
      {apartados.length > 0 && <Enlaces titulo="Apartados sin entregar" clave="apartados" filas={apartados} texto="numero" importe="total" debajo={(a) => `Límite: ${fecha(a.vence)}`} />}
      <section className="p-carta">
        <h2 className="mb-4">Cómo atenderle</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Etiqueta">{[['', 'Sin etiqueta'], ...pares(ETIQUETAS)].map(([clave, texto]) => <button key={clave} type="button" className="p-pestana !bg-[color:var(--p-suave)] aria-pressed:!bg-[color:var(--p-marca)]" aria-pressed={(registro.etiqueta ?? '') === clave} onClick={() => anotar({ etiqueta: clave }, 'Etiqueta guardada')}>{texto}</button>)}</div>
        <Nota key={registro.nota_interna} titulo="Nota interna" ayuda="Tallas, gustos o acuerdos. Solo la ve el equipo." inicial={registro.nota_interna} guardar={(nota_interna) => anotar({ nota_interna }, 'Nota guardada')} />
      </section>
      <section className="p-carta">
        <h2 className="mb-4">Opiniones</h2>
        {!resenas?.length ? <p className="text-[color:var(--p-gris)]">No ha escrito reseñas.</p> : <ul className="grid gap-3">{resenas.map((r) => <li key={r.id} className="flex flex-wrap items-center gap-3"><Link className="font-semibold hover:underline" to={`${raiz}/resenas/${r.id}`}>{r.prenda}</Link><Valor tipo="nota" valor={r.nota} /><Insignia estado={r.estado} /></li>)}</ul>}
        <a className="p-boton claro p-no-imprime mt-5" href={`mailto:${registro.correo}`}>Escribir un correo</a>
      </section>
    </>
  );
}

export function FichaCupon({ registro, relacionados: { pedidos } }) {
  const parte = registro.usos_maximos ? Math.min(100, (registro.usos / registro.usos_maximos) * 100) : null;
  return (
    <>
      {parte !== null && <section className="p-carta"><h2 className="mb-3">Usado {registro.usos} de {registro.usos_maximos} veces</h2><div className="h-3 bg-[color:var(--p-suave)]"><div className="p-crece h-full bg-[color:var(--p-acento)]" style={{ width: `${parte}%` }} /></div></section>}
      <section className="p-carta overflow-x-auto"><h2 className="mb-4">Pedidos con este cupón</h2><TablaPedidos pedidos={pedidos} vacio="Nadie lo ha usado todavía." /></section>
    </>
  );
}

/** Texto editable que se guarda con una acción propia: respuesta pública o nota interna. */
function Nota({ titulo, ayuda, inicial, guardar }) {
  const [texto, setTexto] = useState(inicial ?? '');
  return (
    <form className="p-no-imprime mt-6" onSubmit={(e) => { e.preventDefault(); guardar(texto); }}>
      <label><span className="p-etiqueta">{titulo}</span><textarea rows={3} maxLength={2000} className="p-campo" value={texto} onChange={(e) => setTexto(e.target.value)} /></label>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3"><small className="text-[color:var(--p-gris)]">{ayuda}</small><button type="submit" className="p-boton claro" disabled={texto === (inicial ?? '')}>Guardar</button></div>
    </form>
  );
}

export function FichaResena({ registro, accion }) {
  const poner = (estado, aviso) => accion('estado', { estado }, aviso);
  return (
    <section className="p-carta">
      <Valor tipo="nota" valor={registro.nota} />
      <h2 className="mt-2">{registro.titulo || 'Sin título'}</h2>
      <p className="mt-3 whitespace-pre-line text-lg">{registro.texto}</p>
      <div className="p-no-imprime mt-5 flex flex-wrap gap-2">
        {registro.estado !== 'approved' && <button type="button" className="p-boton" onClick={() => poner('approved', 'Reseña publicada')}>Aprobar y publicar</button>}
        {registro.estado !== 'rejected' && <button type="button" className="p-boton claro" onClick={() => poner('rejected', 'Reseña rechazada')}>Rechazar</button>}
      </div>
      <Nota key={registro.respuesta} titulo="Respuesta de la tienda" ayuda="Se publica debajo de la opinión." inicial={registro.respuesta} guardar={(respuesta) => accion('responder', { respuesta }, 'Respuesta guardada')} />
    </section>
  );
}

export function FichaMensaje({ registro, accion }) {
  const poner = (estado, aviso) => accion('estado', { estado }, aviso);
  return (
    <section className="p-carta">
      <h2>{registro.asunto}</h2>
      <p className="mt-4 whitespace-pre-line text-lg">{registro.texto}</p>
      <div className="p-no-imprime mt-6 flex flex-wrap gap-2">
        <a className="p-boton" href={`mailto:${registro.correo}?subject=${encodeURIComponent(`Re: ${registro.asunto}`)}`}>Responder por correo</a>
        {registro.estado === 'new' && <button type="button" className="p-boton claro" onClick={() => poner('read', 'Marcado como leído')}>Marcar leído</button>}
        {registro.estado !== 'answered' && <button type="button" className="p-boton claro" onClick={() => poner('answered', 'Marcado como respondido')}>Marcar respondido</button>}
        {registro.estado !== 'archived' && <button type="button" className="p-boton claro" onClick={() => poner('archived', 'Mensaje archivado')}>Archivar</button>}
      </div>
      <Nota key={registro.nota_interna} titulo="Nota interna" ayuda="Solo la ve el equipo." inicial={registro.nota_interna} guardar={(nota_interna) => accion('nota', { nota_interna }, 'Nota guardada')} />
    </section>
  );
}
