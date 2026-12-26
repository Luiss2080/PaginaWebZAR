import { useState } from 'react';
import { Link } from 'react-router-dom';
import { pares } from '../campos';
import { usePanel } from '../contexto';
import { aImporte, dinero, fechaHora, numero } from '../formato';
import { RUBROS } from '../gestion';
import Formulario from '../piezas/Formulario';
import { PAGO_MOSTRADOR } from '../modulos';

const TIPOS = { venta: 'Venta', abono: 'Abono', entrada: 'Entrada', retiro: 'Retiro', gasto: 'Gasto' };
const MOVER = [
  { clave: 'tipo', titulo: 'Tipo', tipo: 'lista', opciones: [['entrada', 'Entrada de efectivo'], ['retiro', 'Retiro de efectivo'], ['gasto', 'Gasto pagado con la caja']], obligatorio: true, defecto: 'retiro' },
  { clave: 'importe', titulo: 'Importe (€)', tipo: 'dinero', obligatorio: true }, { clave: 'motivo', titulo: 'Motivo', obligatorio: true, maximo: 160 }, { clave: 'rubro', titulo: 'Rubro', tipo: 'lista', opciones: pares(RUBROS), obligatorio: true, cuando: ['tipo', 'gasto'] }
];
const CORTES = [200, 100, 50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01];
const redondo = (importe) => Math.round(importe * 100) / 100;

/** Turno de caja: de dónde sale lo esperado, movimientos y arqueo. */
export default function FichaCaja({ registro, relacionados: { movimientos }, enviar }) {
  const { raiz, modulos } = usePanel();
  const abierta = registro.estado === 'abierta' && !modulos.caja.soloLectura;
  const cuentas = [['Fondo inicial', registro.fondo], ['Ventas en efectivo', registro.ventas], ['Abonos en efectivo', registro.abonos], ['Entradas', registro.entradas], ['Retiros y gastos', 0 - registro.retiros]];
  const otros = pares(movimientos.filter((m) => m.metodo !== 'efectivo').reduce((suma, m) => ({ ...suma, [m.metodo]: (suma[m.metodo] ?? 0) + m.importe }), {}));
  return (
    <>
      <section className="p-carta">
        <h2 className="mb-4">{registro.estado === 'abierta' ? 'Efectivo que debe haber' : 'Arqueo del turno'}</h2>
        <dl className="p-datos">
          {cuentas.map(([texto, importe]) => <div key={texto}><dt>{texto}</dt><dd>{dinero(importe)}</dd></div>)}
          <div className="border-t border-[color:var(--p-borde)] pt-3"><dt className="!text-[color:var(--p-tinta)]">Esperado</dt><dd className="p-total">{dinero(registro.esperado)}</dd></div>
          {registro.estado === 'cerrada' && <><div><dt>Contado</dt><dd>{dinero(registro.contado)}</dd></div><div><dt>Diferencia</dt><dd className={`font-semibold ${registro.diferencia ? 'text-[color:var(--p-mal)]' : 'text-[color:var(--p-ok)]'}`}>{registro.diferencia ? `${registro.diferencia > 0 ? 'Sobran' : 'Faltan'} ${dinero(Math.abs(registro.diferencia))}` : 'Cuadra'}</dd></div></>}
        </dl>
        {registro.nota && <p className="mt-4 whitespace-pre-line bg-[color:var(--p-suave)] p-4">{registro.nota}</p>}
        {otros.length > 0 && <p className="mt-4 text-[color:var(--p-gris)]">Fuera de la caja se cobró {otros.map(([m, importe]) => `${dinero(importe)} por ${PAGO_MOSTRADOR[m] ?? m}`).join(' y ')}.</p>}
      </section>
      {abierta && <Formulario key={movimientos.length} titulo="Mover efectivo" boton="Registrar" inicial={{}} campos={MOVER} guardar={(v) => enviar('mover', v, 'Movimiento registrado')} />}
      {abierta && <Arqueo esperado={registro.esperado} cerrar={(v) => enviar('cerrar', v, 'Caja cerrada')} />}
      <section className="p-carta overflow-x-auto">
        <h2 className="mb-4">Movimientos del turno</h2>
        {!movimientos.length ? <p className="text-[color:var(--p-gris)]">Todavía no hay movimientos.</p> : (
          <table className="p-tabla fichas">
            <thead><tr><th>Movimiento</th><th>Tipo</th><th>Pago</th><th>Hora</th><th className="num">Importe</th></tr></thead>
            <tbody>{movimientos.map((m, i) => <tr key={i}><td className="font-semibold">{m.enlace ? <Link className="hover:underline" to={`${raiz}/${m.tipo === 'venta' ? 'pedidos' : 'apartados'}/${m.enlace}`}>{m.motivo}</Link> : m.motivo}<small className="block font-normal text-[color:var(--p-gris)]">{m.persona}</small></td><td data-titulo="Tipo">{TIPOS[m.tipo]}</td><td data-titulo="Pago">{PAGO_MOSTRADOR[m.metodo] ?? m.metodo}</td><td data-titulo="Hora">{fechaHora(m.fecha)}</td><td data-titulo="Importe" className="num">{dinero(['retiro', 'gasto'].includes(m.tipo) ? -m.importe : m.importe)}</td></tr>)}</tbody>
          </table>
        )}
      </section>
    </>
  );
}

/** Conteo de billetes y monedas. El total se puede escribir a mano. */
function Arqueo({ esperado, cerrar }) {
  const { avisar, confirmar } = usePanel();
  const [cortes, setCortes] = useState({});
  const [aMano, setAMano] = useState('');
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState({});
  const [ocupado, setOcupado] = useState(false);
  const suma = redondo(CORTES.reduce((total, c) => total + c * (Number(cortes[c]) || 0), 0));
  const contado = aMano === '' ? (Object.values(cortes).some((n) => n !== '') ? suma : null) : aImporte(aMano);
  const diferencia = contado === null ? null : redondo(contado - esperado);
  const guardar = async (evento) => {
    evento.preventDefault();
    if (!(await confirmar({ titulo: 'Cerrar la caja', texto: `Has contado ${dinero(contado)}. Después de cerrar no se puede cambiar.`, boton: 'Cerrar la caja' }))) return;
    setOcupado(true);
    try { await cerrar({ contado, nota }); } catch (fallo) { setErrores(fallo.campos ?? {}); avisar(fallo.message, 'mal'); setOcupado(false); }
  };
  return (
    <form className="p-carta p-no-imprime" onSubmit={guardar}>
      <h2>Contar y cerrar</h2>
      <p className="mb-4 mt-1 text-[color:var(--p-gris)]">Escribe cuántos hay de cada uno, o directamente el total.</p>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 xl:grid-cols-7">{CORTES.map((c) => <label key={c}><span className="p-etiqueta">{c < 1 ? `${Math.round(c * 100)} cént.` : `${c} €`}</span><input type="number" min="0" step="1" inputMode="numeric" className="p-campo" value={cortes[c] ?? ''} disabled={aMano !== ''} onChange={(e) => setCortes((previos) => ({ ...previos, [c]: e.target.value }))} /></label>)}</div>
      <div className="mt-4 grid items-start gap-4 sm:grid-cols-2">
        <label><span className="p-etiqueta">Total contado</span><input className="p-campo" inputMode="decimal" value={aMano} placeholder={suma ? numero(suma) : ''} onChange={(e) => setAMano(e.target.value)} />{errores.contado && <span className="p-error block">{errores.contado}</span>}</label>
        <label><span className="p-etiqueta">Nota{diferencia ? ' *' : ''}</span><input className="p-campo" value={nota} aria-invalid={Boolean(errores.nota)} onChange={(e) => setNota(e.target.value)} />{errores.nota && <span className="p-error block">{errores.nota}</span>}</label>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg" aria-live="polite">{diferencia === null ? 'Todavía no has contado' : diferencia === 0 ? <b className="font-semibold text-[color:var(--p-ok)]">La caja cuadra</b> : <b className="font-semibold text-[color:var(--p-mal)]">{diferencia > 0 ? 'Sobran' : 'Faltan'} {dinero(Math.abs(diferencia))}</b>}</p>
        <button type="submit" className="p-boton" disabled={contado === null || ocupado || (diferencia !== 0 && !nota.trim())}>Cerrar la caja</button>
      </div>
    </form>
  );
}
