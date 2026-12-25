import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useLectura, usePanel } from '../contexto';
import { aCsv, descargar, dia, dinero, fecha, numero } from '../formato';
import { Carga, Cifra, Encabezado, Vacio } from '../piezas/Basicas';
import { Barras } from '../piezas/Graficas';
import Icono from '../piezas/Icono';

export default function Informe() {
  const { clave } = useParams();
  const { informes } = usePanel();
  const informe = informes[clave];
  return informe ? <Hoja clave={clave} informe={informe} /> : <Vacio titulo="Ese informe no existe">Elige uno del centro de informes.</Vacio>;
}

function Hoja({ clave, informe }) {
  const [rango, setRango] = useState(() => ({ desde: dia(89), hasta: dia() }));
  const { datos, error, cargando } = useLectura(`informes/${clave}?desde=${rango.desde}&hasta=${rango.hasta}`);
  const { titulo, detalle, unidades = 'Unidades', importe = 'Importe', nombre, icono } = informe;
  const filas = (datos?.filas ?? []).map((f) => ({ ...f, nombre: informe.dia ? fecha(f.nombre) : informe.textos?.[f.nombre] ?? f.nombre }));
  const suma = (k) => filas.reduce((total, f) => total + Number(f[k]), 0);
  const bajar = () => descargar(`informe-${clave}-${rango.hasta}.csv`, aCsv(filas, [{ clave: 'nombre', titulo: nombre }, { clave: 'unidades', titulo: unidades }, { clave: 'importe', titulo: importe }]));

  return (
    <>
      <Encabezado miga={[['Informes', 'informes'], [titulo]]} titulo={titulo} subtitulo={informe.fijo ? detalle : `${detalle}, del ${fecha(rango.desde)} al ${fecha(rango.hasta)}`} icono={icono}>
        <button type="button" className="p-boton" onClick={() => window.print()}><Icono nombre="imprimir" />Imprimir</button>
        <button type="button" className="p-boton fuerte" onClick={bajar} disabled={!filas.length}><Icono nombre="descargar" />Descargar</button>
      </Encabezado>
      {!informe.fijo && (
        <div className="p-carta p-no-imprime flex flex-wrap gap-3 !p-4">
          {['desde', 'hasta'].map((k) => <label key={k}><span className="p-etiqueta">{k === 'desde' ? 'Desde' : 'Hasta'}</span><input type="date" className="p-campo" value={rango[k]} max={dia()} onChange={(e) => e.target.value && setRango((r) => ({ ...r, [k]: e.target.value }))} /></label>)}
        </div>
      )}
      {error && <Vacio titulo="No se pudo cargar">{error}</Vacio>}
      {!datos && !error && <Carga alto={400} />}
      {datos && !filas.length && <Vacio titulo="Sin datos en este periodo">Amplía las fechas para ver resultados.</Vacio>}
      {filas.length > 0 && (
        <div className={`grid gap-4 transition-opacity ${cargando ? 'opacity-60' : ''}`}>
          <div className="p-kpis"><Cifra titulo={unidades} valor={numero(suma('unidades'))} tono="curso" /><Cifra titulo={importe} valor={dinero(suma('importe'))} tono="ok" orden={1} /><Cifra titulo="Promedio" valor={dinero(suma('importe') / (suma('unidades') || 1))} tono="otro" orden={2} /><Cifra titulo="Filas" valor={numero(filas.length)} orden={3} /></div>
          <div className="p-dos iguales !items-start">
            <section className="p-carta"><h2 className="mb-5">{importe}</h2><Barras filas={filas.slice(0, 12)} clave="importe" formato={dinero} />{filas.length > 12 && <p className="mt-4 text-sm text-[color:var(--p-gris)]">Se muestran 12; la tabla tiene todas.</p>}</section>
            <section className="overflow-x-auto"><table className="p-tabla"><caption className="sr-only">{titulo}</caption><thead><tr><th>{nombre}</th><th className="num">{unidades}</th><th className="num">{importe}</th></tr></thead><tbody>{filas.map((f, i) => <tr key={i}><td>{f.nombre || 'Sin dato'}</td><td className="num">{numero(f.unidades)}</td><td className="num">{dinero(f.importe)}</td></tr>)}</tbody></table></section>
          </div>
        </div>
      )}
    </>
  );
}
