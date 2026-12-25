import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePanel } from '../contexto';
import { dinero, fechaHora, numero } from '../formato';
import { Cifra } from '../piezas/Basicas';

export function FichaPrenda({ registro, relacionados: { variantes, fotos, ventas, nota } }) {
  const { raiz } = usePanel();
  const tallas = [...new Set(variantes.map((v) => v.talla))];
  const colores = [...new Map(variantes.map((v) => [v.color, v.tono]))];
  return (
    <>
      <div className="p-kpis">
        <Cifra titulo="Vendidas" valor={numero(ventas.unidades)} tono="curso" /><Cifra titulo="Ingresos" valor={dinero(ventas.importe)} tono="ok" orden={1} />
        <Cifra titulo="Existencias" valor={numero(registro.stock)} tono="espera" orden={2} /><Cifra titulo="Valoración" valor={nota ? `${nota} / 5` : 'Sin notas'} tono="otro" orden={3} />
      </div>
      <section className="p-carta overflow-x-auto">
        <h2 className="mb-4">Existencias por talla y color</h2>
        <table className="p-tabla text-center">
          <thead><tr><th>Color</th>{tallas.map((t) => <th key={t} className="!text-center">{t}</th>)}</tr></thead>
          <tbody>{colores.map(([color, tono]) => (
            <tr key={color}><th scope="row" className="!bg-transparent"><span className="flex items-center gap-2"><i className="h-4 w-4 rounded-full border border-[color:var(--p-borde)]" style={{ background: tono }} />{color}</span></th>
              {tallas.map((t) => { const v = variantes.find((x) => x.talla === t && x.color === color); return <td key={t}>{v ? <Link to={`${raiz}/inventario/${v.id}`} aria-label={`${color}, talla ${t}: ${v.stock} unidades`} className={`mx-auto grid h-9 min-w-9 max-w-14 place-items-center font-semibold ${v.stock === 0 ? 't-mal' : v.stock <= 4 ? 't-espera' : 't-ok'}`}>{v.stock}</Link> : null}</td>; })}
            </tr>))}
          </tbody>
        </table>
        <p className="mt-3 text-sm text-[color:var(--p-gris)]">Pulsa una cifra para registrar una entrada o una salida.</p>
      </section>
      <section className="p-carta">
        <h2 className="mb-3">Descripción</h2><p className="whitespace-pre-line">{registro.descripcion || 'Sin descripción.'}</p>
        {fotos.length > 1 && <ul className="mt-5 flex gap-3 overflow-x-auto">{fotos.map((f) => <li key={f} className="flex-none"><img src={f} alt="" className="h-36 w-[108px] object-cover" /></li>)}</ul>}
        <p className="p-no-imprime mt-5"><a className="underline underline-offset-4" href={`/producto/${registro.id}`}>Ver en la tienda</a></p>
      </section>
    </>
  );
}

const TIPOS = { in: 'Entrada', out: 'Salida', adjust: 'Recuento', sale: 'Venta', return: 'Devolución' };

export function FichaInventario({ registro, relacionados: { movimientos }, accion }) {
  const [datos, setDatos] = useState({ tipo: 'in', cantidad: '', motivo: '' });
  const [errores, setErrores] = useState({});
  const cantidad = Number(datos.cantidad) || 0;
  const queda = datos.cantidad === '' ? registro.stock : { in: registro.stock + cantidad, out: registro.stock - cantidad, adjust: cantidad }[datos.tipo];
  const mover = async (evento) => {
    evento.preventDefault();
    const fallos = await accion('ajustar', datos, 'Movimiento registrado');
    setErrores(fallos ?? {});
    if (!fallos) setDatos((d) => ({ ...d, cantidad: '', motivo: '' }));
  };
  return (
    <>
      <form onSubmit={mover} className="p-carta p-no-imprime">
        <h2 className="mb-4">Registrar un movimiento</h2>
        <div className="p-pestanas" role="group" aria-label="Tipo">{['in', 'out', 'adjust'].map((t) => <button key={t} type="button" className="p-pestana !bg-[color:var(--p-suave)] aria-pressed:!bg-[color:var(--p-marca)]" aria-pressed={datos.tipo === t} onClick={() => setDatos((d) => ({ ...d, tipo: t }))}>{TIPOS[t]}</button>)}</div>
        <div className="mt-4 grid gap-4 sm:grid-cols-[150px_1fr]">
          <label><span className="p-etiqueta">{datos.tipo === 'adjust' ? 'Unidades contadas' : 'Cantidad'}</span><input required type="number" min="0" step="1" className="p-campo" aria-invalid={Boolean(errores.cantidad)} value={datos.cantidad} onChange={(e) => setDatos((d) => ({ ...d, cantidad: e.target.value }))} />{errores.cantidad && <span className="p-error block">{errores.cantidad}</span>}</label>
          <label><span className="p-etiqueta">Motivo</span><input className="p-campo" maxLength={200} value={datos.motivo} onChange={(e) => setDatos((d) => ({ ...d, motivo: e.target.value }))} placeholder="Compra a proveedor, daño, recuento…" /></label>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><p>Quedarán <b className={`text-xl font-semibold ${queda < 0 ? 'text-[color:var(--p-mal)]' : ''}`}>{queda}</b> unidades</p><button type="submit" className="p-boton" disabled={datos.cantidad === '' || queda < 0}>Registrar</button></div>
      </form>
      <section className="p-carta overflow-x-auto">
        <h2 className="mb-4">Movimientos</h2>
        {!movimientos.length ? <p className="text-[color:var(--p-gris)]">Todavía no hay movimientos.</p> : (
          <table className="p-tabla fichas"><thead><tr><th>Tipo</th><th className="num">Cambio</th><th className="num">Quedaron</th><th>Motivo</th><th>Autor</th><th>Fecha</th></tr></thead>
            <tbody>{movimientos.map((m, i) => <tr key={i}><td className="font-semibold">{TIPOS[m.tipo]}</td><td data-titulo="Cambio" className="num">{m.cantidad > 0 ? '+' : ''}{m.cantidad}</td><td data-titulo="Quedaron" className="num">{m.stock}</td><td data-titulo="Motivo">{m.motivo || 'Sin motivo'}</td><td data-titulo="Autor">{m.persona}</td><td>{fechaHora(m.fecha)}</td></tr>)}</tbody>
          </table>)}
      </section>
    </>
  );
}
