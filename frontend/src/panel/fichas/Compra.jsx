import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePanel } from '../contexto';
import { dinero, fecha, numero } from '../formato';
import Icono from '../piezas/Icono';

const VACIA = { prenda: '', variante_id: '', cantidad: '1', costo: '' };

/** Prendas que se piden a un proveedor. Solo cambia en borrador; al recibirla entra al inventario. */
export default function FichaCompra({ registro, relacionados: { lineas }, accion, enviar }) {
  const { raiz, modulos, confirmar } = usePanel();
  const suya = !modulos.compras.soloLectura;
  const borrador = registro.estado === 'borrador' && suya;
  const recibir = async () => {
    if (await confirmar({ titulo: 'Recibir la compra', texto: `${numero(registro.unidades)} prendas se suman al inventario y ${dinero(registro.total)} cuentan en el balance de hoy.`, boton: 'Recibir' })) accion('estado', { estado: 'recibida' }, 'Compra recibida: el inventario está al día');
  };
  const cancelar = async () => {
    const motivo = await confirmar({ titulo: 'Cancelar la compra', motivo: 'Motivo', boton: 'Cancelar la compra', peligro: true });
    if (motivo) accion('estado', { estado: 'cancelada', motivo }, 'Compra cancelada');
  };
  return (
    <>
      <section className="p-carta">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><h2>{registro.unidades ? `${numero(registro.unidades)} ${registro.unidades === 1 ? 'prenda' : 'prendas'}` : 'Sin prendas todavía'}</h2><b className="p-total">{dinero(registro.total)}</b></div>
        {registro.motivo && <p className="mb-5 bg-[color:var(--p-mal-suave)] p-4 text-[color:var(--p-mal)]">Cancelada. {registro.motivo}</p>}
        {registro.estado === 'recibida' && <p className="mb-5 bg-[color:var(--p-ok-suave)] p-4 text-[color:var(--p-ok)]">Recibida el {fecha(registro.recibida_el)}: ya está en el inventario.</p>}
        {!lineas.length && <p className="text-[color:var(--p-gris)]">Añade abajo las tallas y colores que vas a pedir.</p>}
        <ul className="grid gap-4">
          {lineas.map((l) => (
            <li key={l.id} className="flex items-center gap-4">
              {l.imagen && <img src={l.imagen} alt="" className="h-20 w-[60px] flex-none object-cover" />}
              <p className="min-w-0 flex-1"><Link to={`${raiz}/prendas/${l.prenda_id}`} className="font-semibold hover:underline">{l.prenda}</Link><small className="block text-[color:var(--p-gris)]">{`Talla ${l.talla}, ${l.color}, ${l.cantidad} × ${dinero(l.precio)}`}</small></p>
              <b className="font-semibold">{dinero(l.total)}</b>
              {borrador && <button type="button" className="p-accion mal p-no-imprime" aria-label={`Quitar ${l.prenda}, talla ${l.talla}`} title="Quitar" onClick={() => accion('quitar', { linea_id: l.id }, 'Prenda quitada')}><Icono nombre="borrar" /></button>}
            </li>
          ))}
        </ul>
        {registro.nota && <p className="mt-5 whitespace-pre-line bg-[color:var(--p-suave)] p-4">{registro.nota}</p>}
        {suya && ['borrador', 'pedida'].includes(registro.estado) && (
          <div className="p-no-imprime mt-6 flex flex-wrap gap-2">
            {borrador && <button type="button" className="p-boton" disabled={!lineas.length} onClick={() => accion('estado', { estado: 'pedida' }, 'Compra marcada como pedida')}><Icono nombre="camion" />Marcar como pedida</button>}
            {registro.estado === 'pedida' && <button type="button" className="p-boton" onClick={recibir}><Icono nombre="cajas" />Recibir en el inventario</button>}
            <button type="button" className="p-boton claro" onClick={cancelar}>Cancelar la compra</button>
          </div>
        )}
      </section>
      {borrador && <Linea key={lineas.length} lineas={lineas} guardar={(v) => enviar('linea', v, 'Prenda añadida')} />}
    </>
  );
}

/** Primero la prenda y después su talla y color: así la lista queda corta. */
function Linea({ lineas, guardar }) {
  const { opciones, avisar } = usePanel();
  const [datos, setDatos] = useState(VACIA);
  const [errores, setErrores] = useState({});
  const [ocupado, setOcupado] = useState(false);
  const variantes = (opciones.variantes ?? []).filter((v) => String(v.prenda_id) === datos.prenda);
  const repetida = lineas.some((l) => String(l.variante_id) === datos.variante_id);
  const poner = (cambio) => { setDatos((previos) => ({ ...previos, ...cambio })); setErrores({}); };
  const enviar = async (evento) => {
    evento.preventDefault();
    setOcupado(true);
    try {
      await guardar({ variante_id: datos.variante_id, cantidad: datos.cantidad, costo: datos.costo });
      setDatos(VACIA);
    } catch (fallo) { setErrores(fallo.campos ?? {}); avisar(fallo.message, 'mal'); }
    setOcupado(false);
  };
  const error = (clave) => errores[clave] && <span className="p-error block" role="alert">{errores[clave]}</span>;
  return (
    <form className="p-carta p-no-imprime" onSubmit={enviar}>
      <h2 className="mb-4">Añadir una prenda</h2>
      <div className="grid items-start gap-4 md:grid-cols-2">
        <label><span className="p-etiqueta">Prenda</span><select className="p-campo" required value={datos.prenda} onChange={(e) => poner({ prenda: e.target.value, variante_id: '' })}><option value="">Elige una prenda</option>{(opciones.prendas ?? []).map((p) => <option key={p.valor_id} value={p.valor_id}>{p.texto}</option>)}</select></label>
        <label><span className="p-etiqueta">Talla y color</span><select className="p-campo" required disabled={!datos.prenda} value={datos.variante_id} onChange={(e) => poner({ variante_id: e.target.value })}><option value="">{datos.prenda && !variantes.length ? 'No tiene variantes' : 'Elige una opción'}</option>{variantes.map((v) => <option key={v.valor_id} value={v.valor_id}>{v.texto}</option>)}</select>{error('variante_id')}</label>
        <label><span className="p-etiqueta">Cantidad</span><input className="p-campo" type="number" min="1" step="1" inputMode="numeric" required value={datos.cantidad} onChange={(e) => poner({ cantidad: e.target.value })} />{error('cantidad')}</label>
        <label><span className="p-etiqueta">Costo por prenda (€)</span><input className="p-campo" type="number" min="0.01" step="0.01" inputMode="decimal" required value={datos.costo} onChange={(e) => poner({ costo: e.target.value })} />{error('costo')}</label>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><p className="text-[color:var(--p-gris)]">{repetida ? 'Ya está en la compra: se reemplazan su cantidad y su costo.' : ''}</p><button type="submit" className="p-boton" disabled={ocupado}>{ocupado ? 'Guardando…' : 'Añadir'}</button></div>
    </form>
  );
}
