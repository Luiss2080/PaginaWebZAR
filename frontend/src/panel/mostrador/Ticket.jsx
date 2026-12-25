import { useState } from 'react';
import { usePanel } from '../contexto';
import { aImporte, dia, dinero } from '../formato';
import Icono from '../piezas/Icono';
import { PAGO_MOSTRADOR } from '../modulos';

/** Lo que lleva el cliente y cómo lo paga. */
export default function Ticket({ items, cuenta, poner, vender }) {
  const { avisar, modulos } = usePanel();
  const [apartar, setApartar] = useState(false);
  const [vence, setVence] = useState(() => dia(-15));
  const [sena, setSena] = useState('');
  const [errores, setErrores] = useState({});
  const [metodo, setMetodo] = useState('efectivo');
  const [cliente, setCliente] = useState('');
  const [telefono, setTelefono] = useState('');
  const [recibido, setRecibido] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const cambiar = (n, cantidad) => poner((previos) => (cantidad ? previos.map((i, k) => (k === n ? { ...i, cantidad } : i)) : previos.filter((_, k) => k !== n)));
  const entregado = aImporte(recibido);
  const cobrar = async (evento) => {
    evento.preventDefault();
    setOcupado(true);
    setErrores({});
    try { await vender({ metodo, cliente, telefono, ...(apartar && { apartar, vence, sena: aImporte(sena) }) }); } catch (fallo) { setErrores(fallo.campos ?? {}); avisar(fallo.message, 'mal'); setOcupado(false); }
  };
  return (
    <form id="ticket" onSubmit={cobrar} className="p-carta p-ticket scroll-mb-24">
      <div className="mb-3 flex items-center justify-between"><h2>Ticket</h2>{items.length > 0 && <button type="button" className="underline underline-offset-4" onClick={() => poner([])}>Vaciar</button>}</div>
      {!items.length && <p className="bg-[color:var(--p-suave)] px-4 py-8 text-center text-[color:var(--p-gris)]">Toca una prenda para sumarla.</p>}
      <ul className="grid grid-cols-1 gap-3">
        {items.map((i, n) => (
          <li key={i.variante.id} className="p-linea">
            <p className="min-w-0 flex-1"><b className="p-corte block font-semibold">{i.prenda.nombre}</b><small className="text-[color:var(--p-gris)]">{`Talla ${i.variante.talla}, ${i.variante.color}, ${dinero(i.prenda.precio)}`}</small></p>
            <button type="button" className="p-accion" aria-label="Quitar una" onClick={() => cambiar(n, i.cantidad - 1)}><Icono nombre={i.cantidad === 1 ? 'borrar' : 'menos'} tamano={16} /></button>
            <b className="w-6 text-center">{i.cantidad}</b>
            <button type="button" className="p-accion" aria-label="Sumar una" disabled={i.cantidad >= i.variante.stock} onClick={() => cambiar(n, i.cantidad + 1)}><Icono nombre="mas" tamano={16} /></button>
          </li>
        ))}
      </ul>
      {!modulos.apartados.oculto && !modulos.apartados.soloLectura && <div className="mt-5 grid grid-cols-2 gap-2" role="group" aria-label="Operación">{[[false, 'Vender'], [true, 'Apartar']].map(([valor, texto]) => <button key={texto} type="button" className="p-pestana !bg-[color:var(--p-suave)] aria-pressed:!bg-[color:var(--p-marca)]" aria-pressed={apartar === valor} onClick={() => setApartar(valor)}>{texto}</button>)}</div>}
      <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="Forma de pago">{Object.entries(PAGO_MOSTRADOR).map(([clave, texto]) => <button key={clave} type="button" className="p-pestana !bg-[color:var(--p-suave)] aria-pressed:!bg-[color:var(--p-marca)]" aria-pressed={metodo === clave} onClick={() => setMetodo(clave)}>{texto}</button>)}</div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2">
        <label><span className="p-etiqueta">Cliente{!apartar && ' (opcional)'}</span><input className="p-campo" required={apartar} value={cliente} maxLength={120} onChange={(e) => setCliente(e.target.value)} /></label>
        <label><span className="p-etiqueta">Teléfono{!apartar && ' (opcional)'}</span><input className="p-campo" required={apartar} type="tel" value={telefono} maxLength={50} onChange={(e) => setTelefono(e.target.value)} /></label>
        {apartar && <label><span className="p-etiqueta">Señal</span><input className="p-campo" required inputMode="decimal" value={sena} onChange={(e) => setSena(e.target.value)} />{errores.sena && <span className="p-error block">{errores.sena}</span>}</label>}
        {apartar && <label><span className="p-etiqueta">Fecha límite</span><input className="p-campo" required type="date" min={dia()} value={vence} onChange={(e) => setVence(e.target.value)} />{errores.vence && <span className="p-error block">{errores.vence}</span>}</label>}
        {!apartar && metodo === 'efectivo' && <label><span className="p-etiqueta">Recibido</span><input className="p-campo" inputMode="decimal" value={recibido} onChange={(e) => setRecibido(e.target.value)} /></label>}
        {!apartar && metodo === 'efectivo' && cuenta && entregado !== null && <p className="self-end pb-2">{entregado >= cuenta.total ? 'Cambio' : 'Falta'}: <b className="text-lg font-semibold">{dinero(Math.abs(entregado - cuenta.total))}</b></p>}
      </div>
      <p className="mt-5 flex items-baseline justify-between border-t border-[color:var(--p-borde)] pt-4"><span>Total</span><strong className="p-total">{cuenta ? dinero(cuenta.total) : items.length ? '…' : dinero(0)}</strong></p>
      <button type="submit" className="p-boton mt-4 w-full !min-h-[52px] text-lg" disabled={!cuenta || !items.length || ocupado}>{ocupado ? 'Guardando…' : apartar ? 'Cobrar la señal y apartar' : 'Cobrar'}</button>
    </form>
  );
}
