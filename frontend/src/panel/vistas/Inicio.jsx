import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLectura, usePanel } from '../contexto';
import { dia, dinero, fecha, hace, numero, variacion } from '../formato';
import { Carga, Cifra, Encabezado, Insignia, Persona, Vacio } from '../piezas/Basicas';
import { Area, Barras, Dona } from '../piezas/Graficas';
import Icono from '../piezas/Icono';
import Dia from './Dia';

const RANGOS = [[7, '7 días'], [30, '30 días'], [90, '90 días'], [365, '12 meses']];

export default function Inicio() {
  const { raiz, yo, paginas, modulos, accesos, avisosDe, contadores, estados, acciones, coloresPedido } = usePanel();
  const navegar = useNavigate();
  const [periodo, setPeriodo] = useState(() => ({ dias: 30, desde: dia(29), hasta: dia() }));
  const [serie, setSerie] = useState('ventas');
  const [reparto, setReparto] = useState('categorias');
  const { datos, error, cargando, recargar } = useLectura(`resumen?desde=${periodo.desde}&hasta=${periodo.hasta}`);

  if (error) return <Vacio titulo="No se pudo cargar el resumen">{error}. <button type="button" className="underline" onClick={recargar}>Reintentar</button></Vacio>;
  const saludo = `Hola, ${yo.nombre.split(' ')[0]}.`;
  const formatoEje = (v, corto) => (serie === 'pedidos' ? numero(corto ? Math.round(v * 10) / 10 : v) : corto ? `${numero(v)} €` : dinero(v));

  return (
    <>
      <Encabezado titulo={saludo} resalte="Así va la tienda" subtitulo={`Del ${fecha(periodo.desde)} al ${fecha(periodo.hasta)}`}>
        <button type="button" className="p-boton" onClick={recargar}><Icono nombre="actualizar" />Actualizar</button>
        <Link to={`${raiz}/informes`} className="p-boton"><Icono nombre="grafico" />Informes</Link>
        <Link to={`${raiz}/pedidos?estado=pending`} className="p-boton fuerte"><Icono nombre="bolsa" />Pedidos pendientes</Link>
      </Encabezado>

      <div className="p-carta flex flex-wrap items-center gap-3 !p-3">
        <div className="p-pestanas" role="group" aria-label="Periodo">
          {RANGOS.map(([dias, texto]) => <button key={dias} type="button" className="p-pestana" aria-pressed={periodo.dias === dias} onClick={() => setPeriodo({ dias, desde: dia(dias - 1), hasta: dia() })}>{texto}</button>)}
        </div>
        <div className="ml-auto flex items-center gap-2">
          {['desde', 'hasta'].map((k) => <input key={k} type="date" aria-label={k === 'desde' ? 'Desde' : 'Hasta'} className="p-campo !w-auto" value={periodo[k]} max={dia()} onChange={(e) => e.target.value && setPeriodo((p) => ({ ...p, dias: 0, [k]: e.target.value }))} />)}
        </div>
      </div>

      {!datos ? <Carga alto={620} /> : (
        <div className={`grid grid-cols-1 gap-4 transition-opacity ${cargando ? 'opacity-60' : ''}`}>
          <div className="p-kpis">
            {[['Ventas', 'total', dinero, 'ok'], ['Pedidos', 'pedidos', numero, 'curso'], ['Prendas vendidas', 'unidades', numero, 'otro'], ['Clientes que compraron', 'clientes', numero, 'espera']].map(([titulo, clave, formato, tono], i) => (
              <Cifra key={clave} orden={i} titulo={titulo} valor={formato(datos.actual[clave])} tono={tono}><Cambio valor={variacion(datos.actual[clave], datos.anterior[clave])} /></Cifra>
            ))}
          </div>

          <Dia dia={datos.dia} recargar={recargar} />

          <div className="p-dos parejo">
            <section className="p-carta flex flex-col">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2>Evolución</h2>
                <Opciones valor={serie} poner={setSerie} lista={[['ventas', 'Ventas'], ['pedidos', 'Pedidos']]} />
              </div>
              <Area puntos={datos.serie} clave={serie} formato={formatoEje} titulo={`${serie === 'ventas' ? 'Ventas' : 'Pedidos'} por día`} />
            </section>
            <section className="p-carta">
              <h2 className="mb-4">Estado de los pedidos</h2>
              <Dona centro="pedidos" alElegir={(estado) => navegar(`${raiz}/pedidos?estado=${estado}`)} partes={modulos.pedidos.estados.map((clave) => ({ clave, nombre: estados[clave][0], color: coloresPedido[clave], cantidad: Number(datos.estados.find((e) => e.estado === clave)?.cantidad ?? 0) }))} />
            </section>
          </div>

          <div className="p-dos iguales">
            <section className="p-carta">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2>Lo que más vende</h2>
                <Opciones valor={reparto} poner={setReparto} lista={[['categorias', 'Categorías'], ['prendas', 'Prendas']]} />
              </div>
              {datos[reparto].length ? <Barras filas={datos[reparto]} clave="importe" formato={dinero} /> : <p className="text-[color:var(--p-gris)]">No hubo ventas en este periodo.</p>}
            </section>
            <section className="p-carta">
              <h2 className="mb-3">Por atender</h2>
              <ul>
                {avisosDe.map(([clave, texto, consulta]) => (
                  <li key={clave}><Link to={`${raiz}/${clave}${consulta}`} className="flex items-center gap-3 px-2 py-2 hover:bg-[color:var(--p-suave)]"><span className="p-cuadro suave"><Icono nombre={modulos[clave].icono} tamano={18} /></span>{texto}<b className="ml-auto text-lg font-semibold">{contadores[clave] ?? 0}</b></Link></li>
                ))}
              </ul>
              <p className="mt-3 flex justify-between gap-3 bg-[color:var(--p-suave)] px-4 py-3"><span>Por cobrar en {numero(datos.por_cobrar.pedidos)} pedidos</span><b className="font-semibold">{dinero(datos.por_cobrar.total)}</b></p>
            </section>
          </div>

          <div className="p-dos">
            {!modulos.pedidos.oculto && <section className="p-carta overflow-x-auto">
              <h2 className="mb-3">Últimos pedidos</h2>
              <table className="p-tabla fichas"><thead><tr><th>Pedido</th><th>Cliente</th><th>Estado</th><th className="num">Total</th></tr></thead>
                <tbody>{datos.recientes.map((p) => <tr key={p.id}><td><Link className="font-semibold hover:underline" to={`${raiz}/pedidos/${p.id}`}>{p.numero}</Link><small className="block text-[color:var(--p-gris)]">{hace(p.fecha)}</small></td><td data-titulo="Cliente">{p.cliente}</td><td data-titulo="Estado"><Insignia estado={p.estado} /></td><td data-titulo="Total" className="num">{dinero(p.total)}</td></tr>)}</tbody>
              </table>
            </section>}
            <section className="p-carta">
              <h2 className="mb-4">Actividad reciente</h2>
              {!datos.actividad.length && <p className="text-[color:var(--p-gris)]">Los cambios del equipo aparecerán aquí.</p>}
              <ul className="grid gap-4">
                {datos.actividad.map((a, i) => <li key={i} className="flex gap-3"><Persona nombre={a.persona} /><p className="min-w-0 leading-snug"><b className="font-semibold">{acciones[a.accion] ?? a.accion}</b> en {(modulos[a.entidad] ?? paginas[a.entidad])?.titulo.toLowerCase() ?? a.entidad}<small className="block text-[color:var(--p-gris)]">{a.persona}, {hace(a.fecha)}</small></p></li>)}
              </ul>
            </section>
          </div>

          <nav aria-label="Accesos" className="p-kpis">
            {accesos.map((clave) => { const m = modulos[clave] ?? paginas[clave]; return <Link key={clave} to={`${raiz}/${clave}`} className="p-carta group flex items-center gap-3"><span className="p-cuadro transition-transform group-hover:scale-110"><Icono nombre={m.icono} /></span><span className="min-w-0"><b className="block font-semibold">{m.titulo}</b><small className="p-corte block text-[color:var(--p-gris)]">{m.detalle}</small></span></Link>; })}
          </nav>
        </div>
      )}
    </>
  );
}

function Cambio({ valor }) {
  if (valor === null) return <small className="block text-[13px]">Sin periodo anterior</small>;
  return <small className={`block text-[13px] ${valor >= 0 ? '!text-[color:var(--p-ok)]' : '!text-[color:var(--p-mal)]'}`}>{valor >= 0 ? '▲' : '▼'} {Math.abs(valor)} % frente al periodo anterior</small>;
}

function Opciones({ valor, poner, lista }) {
  return <div className="flex gap-1 bg-[color:var(--p-suave)] p-1" role="group">{lista.map(([clave, texto]) => <button key={clave} type="button" className="p-pestana !min-h-8 !bg-transparent !py-1 aria-pressed:!bg-[color:var(--p-marca)]" aria-pressed={valor === clave} onClick={() => poner(clave)}>{texto}</button>)}</div>;
}
