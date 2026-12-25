import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLectura, usePanel } from '../contexto';
import { dinero, numero } from '../formato';
import { Carga, Dialogo, Encabezado, Vacio } from '../piezas/Basicas';
import Icono from '../piezas/Icono';
import Recibo from './Recibo';
import Ticket from './Ticket';

const plano = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const paraServidor = (items) => items.map((i) => ({ variante_id: i.variante.id, cantidad: i.cantidad }));
const existencias = (prenda) => prenda.variantes.reduce((suma, v) => suma + v.stock, 0);

/** Venta en la tienda: elegir prendas, cobrar y entregar en el acto. */
export default function Mostrador() {
  const { raiz, modulos, pedir, avisar, refrescar } = usePanel();
  const { datos, error, recargar } = useLectura('mostrador');
  const [texto, setTexto] = useState('');
  const [categoria, setCategoria] = useState('');
  const [items, setItems] = useState([]);
  const [cotizado, setCotizado] = useState(null);
  const cuenta = cotizado?.items === items ? cotizado : null;
  const [elegida, setElegida] = useState(null);
  const [venta, setVenta] = useState(null);

  // El importe lo pone el servidor: aquí solo se muestra.
  useEffect(() => {
    let vigente = true;
    if (!items.length) return undefined;
    pedir('mostrador', { cotizar: true, items: paraServidor(items) }).then((c) => vigente && setCotizado({ ...c, items })).catch((fallo) => vigente && avisar(fallo.message, 'mal'));
    return () => { vigente = false; };
  }, [items, pedir, avisar]);

  if (error) return <Vacio titulo="No se pudo abrir el mostrador">{error}</Vacio>;
  if (!datos) return <Carga alto={620} />;
  if (venta) return <Recibo venta={venta} otra={() => { setVenta(null); setItems([]); recargar(); }} />;

  const llevadas = (prenda) => items.filter((i) => i.prenda.id === prenda.id).reduce((suma, i) => suma + i.cantidad, 0);
  const agregar = (prenda, variante) => {
    setElegida(null);
    setItems((previos) => {
      const n = previos.findIndex((i) => i.variante.id === variante.id);
      if (n < 0) return [...previos, { prenda, variante, cantidad: 1 }];
      return previos.map((i, k) => (k === n ? { ...i, cantidad: Math.min(i.cantidad + 1, variante.stock) } : i));
    });
  };
  const vender = async (cliente) => {
    const hecha = await pedir('mostrador', { ...cliente, items: paraServidor(items) });
    refrescar();
    setVenta({ ...hecha, ...cliente, lineas: cuenta.lineas });
  };
  const categorias = [...new Set(datos.prendas.map((p) => p.categoria))];
  const visibles = datos.prendas.filter((p) => (!categoria || p.categoria === categoria) && plano(p.nombre).includes(plano(texto.trim())));

  return (
    <>
      <Encabezado miga={[['Ventas'], ['Mostrador']]} titulo="Venta en" resalte="mostrador" subtitulo="Se entrega y se cobra en el momento; las existencias se descuentan solas." icono="caja">
        {!modulos.caja.oculto && <Link className={`p-boton ${datos.caja ? '' : 'fuerte'}`} to={`${raiz}/caja/${datos.caja ? datos.caja.id : 'nuevo'}`}><Icono nombre="candado" />{datos.caja ? `Caja ${datos.caja.numero} abierta` : 'Abrir la caja'}</Link>}
      </Encabezado>
      <div className="p-dos">
        <section className="grid gap-3">
          <div className="p-carta grid gap-3 !p-4">
            <input type="search" className="p-campo" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar una prenda" aria-label="Buscar una prenda" />
            <div className="p-pestanas" role="group" aria-label="Categoría">{['', ...categorias].map((c) => <button key={c} type="button" className="p-pestana !bg-[color:var(--p-suave)] aria-pressed:!bg-[color:var(--p-marca)]" aria-pressed={categoria === c} onClick={() => setCategoria(c)}>{c || 'Todo'}</button>)}</div>
          </div>
          {!visibles.length && <Vacio titulo="Ninguna prenda coincide">Prueba con otra palabra o categoría.</Vacio>}
          <ul className="p-estante">
            {visibles.map((p) => {
              const quedan = existencias(p) - llevadas(p);
              return (
                <li key={p.id}>
                  <button type="button" onClick={() => setElegida(p)} disabled={quedan <= 0}>
                    <img src={p.imagen} alt="" loading="lazy" />
                    <span className="block p-3"><b className="p-corte block font-semibold">{p.nombre}</b><span className="flex justify-between gap-2">{dinero(p.precio)}<small className="text-[color:var(--p-gris)]">{quedan > 0 ? `${numero(quedan)} en tienda` : 'Agotada'}</small></span></span>
                    {llevadas(p) > 0 && <span className="p-globo !right-2 !top-2">{llevadas(p)}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
        <Ticket items={items} cuenta={cuenta} poner={setItems} vender={vender} />
      </div>
      {items.length > 0 && <button type="button" className="p-ir-ticket" onClick={() => document.getElementById('ticket').scrollIntoView({ behavior: 'smooth', block: 'end' })}><Icono nombre="caja" />{numero(items.reduce((suma, i) => suma + i.cantidad, 0))} en el ticket<b className="ml-auto font-semibold">{cuenta ? dinero(cuenta.total) : '…'}</b></button>}
      {elegida && <Variante prenda={elegida} items={items} cerrar={() => setElegida(null)} agregar={agregar} />}
    </>
  );
}

/** Las existencias son por talla y color: se elige la variante exacta que se entrega. */
function Variante({ prenda, items, cerrar, agregar }) {
  const quedan = (v) => v.stock - (items.find((i) => i.variante.id === v.id)?.cantidad ?? 0);
  return (
    <Dialogo titulo={prenda.nombre} alCerrar={cerrar}>
      <p className="mb-4 text-lg">{dinero(prenda.precio)}</p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {prenda.variantes.map((v) => (
          <li key={v.id}>
            <button type="button" className="flex w-full items-center justify-between gap-3 bg-[color:var(--p-suave)] p-3 text-left hover:bg-[color:var(--p-borde)]" disabled={quedan(v) <= 0} onClick={() => agregar(prenda, v)}>
              <span><b className="block font-semibold">Talla {v.talla}</b>{v.color}</span>
              <small className="text-[color:var(--p-gris)]">{quedan(v) > 0 ? `Quedan ${numero(quedan(v))}` : 'Agotada'}</small>
            </button>
          </li>
        ))}
      </ul>
    </Dialogo>
  );
}
