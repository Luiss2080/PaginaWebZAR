import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLectura, usePanel } from '../contexto';
import { aCsv, descargar, dinero, fecha, numero } from '../formato';
import { RUBROS } from '../gestion';
import { Carga, Cifra, Encabezado, Vacio } from '../piezas/Basicas';
import { Barras, Columnas } from '../piezas/Graficas';
import Icono from '../piezas/Icono';

const nombreMes = (mes) => fecha(`${mes}-01`, { month: 'long' });

export default function Balance() {
  const { raiz, pedir, avisar, confirmar, refrescar } = usePanel();
  const [anio, setAnio] = useState(null);
  const { datos, error, cargando, recargar } = useLectura(`balance${anio ? `?anio=${anio}` : ''}`);
  if (error) return <Vacio titulo="No se pudo cargar el balance">{error}</Vacio>;
  if (!datos) return <Carga alto={620} />;

  const columnas = [['ventas', 'Ventas cobradas'], ['compras', 'Compras'], ['gastos', 'Gastos'], ['otros', 'Otros movimientos'], ['resultado', 'Resultado']];
  const suma = (clave) => datos.meses.reduce((total, m) => total + m[clave], 0);
  const visibles = datos.meses.filter((m) => m.mes === datos.hoy || m.cerrado || m.ventas || m.gastos || m.compras || m.otros);
  const cambiar = async (mes, reabrir) => {
    const texto = reabrir ? 'Se podrán volver a cambiar sus gastos y los importes se calcularán de nuevo.' : 'Los importes quedan guardados y sus gastos ya no se pueden cambiar. Puedes reabrirlo más adelante.';
    if (!(await confirmar({ titulo: `${reabrir ? 'Reabrir' : 'Cerrar'} ${nombreMes(mes)}`, texto, boton: reabrir ? 'Reabrir' : 'Cerrar el mes' }))) return;
    try {
      await pedir('balance', { mes, reabrir });
      avisar(reabrir ? 'Mes reabierto' : 'Mes cerrado');
      recargar();
      refrescar();
    } catch (fallo) { avisar(fallo.message, 'mal'); }
  };
  const bajar = () => descargar(`balance-${datos.anio}.csv`, aCsv(visibles.map((m) => ({ ...m, mes: nombreMes(m.mes) })), [{ clave: 'mes', titulo: 'Mes' }, ...columnas.map(([clave, titulo]) => ({ clave, titulo }))]));

  return (
    <>
      <Encabezado miga={[['Dinero'], ['Balance']]} titulo="Balance de" resalte={datos.anio} subtitulo="Lo cobrado menos lo pagado, mes a mes." icono="balance">
        <button type="button" className="p-boton" disabled={datos.anio <= 2020} onClick={() => setAnio(datos.anio - 1)}><Icono nombre="izquierda" />{datos.anio - 1}</button>
        {datos.anio < datos.actual && <button type="button" className="p-boton" onClick={() => setAnio(datos.anio + 1)}>{datos.anio + 1}<Icono nombre="derecha" /></button>}
        <Link className="p-boton" to={`${raiz}/libro?desde=${datos.anio}-01-01&hasta=${datos.anio}-12-31`}><Icono nombre="libro" />Ver el libro</Link>
        <button type="button" className="p-boton fuerte" onClick={bajar}><Icono nombre="descargar" />Descargar</button>
      </Encabezado>
      <div className={`grid grid-cols-1 gap-4 transition-opacity ${cargando ? 'opacity-60' : ''}`}>
        <div className="p-kpis">
          <Cifra titulo="Ventas cobradas" valor={dinero(suma('ventas'))} tono="ok" />
          <Cifra titulo="Compras y gastos" valor={dinero(suma('compras') + suma('gastos'))} tono="espera" orden={2} />
          <Cifra titulo="Resultado" valor={dinero(suma('resultado'))} tono={suma('resultado') < 0 ? 'mal' : 'ok'} orden={3} />
          <Cifra titulo="Meses cerrados" valor={numero(datos.meses.filter((m) => m.cerrado).length)} orden={4} />
        </div>
        <div className="p-dos">
          <section className="p-carta">
            <h2 className="mb-4">Ingresos y egresos</h2>
            <Columnas grupos={datos.meses.map((m) => ({ clave: m.mes, nombre: nombreMes(m.mes), corto: fecha(`${m.mes}-01`, { month: 'short' }), valores: [m.ventas + Math.max(0, m.otros), m.compras + m.gastos + Math.max(0, -m.otros)] }))} series={[['Ingresos', 'var(--p-serie-a)'], ['Egresos', 'var(--p-serie-b)']]} formato={dinero} />
          </section>
          <section className="p-carta">
            <h2 className="mb-5">En qué se gasta</h2>
            {datos.rubros.length ? <Barras filas={datos.rubros.map((r) => ({ ...r, nombre: RUBROS[r.nombre] }))} clave="importe" formato={dinero} /> : <p className="text-[color:var(--p-gris)]">No hay gastos pagados este año. <Link to={`${raiz}/gastos/nuevo`} className="underline underline-offset-4">Cargar uno</Link></p>}
          </section>
        </div>
        {visibles.length > 0 && <section className="overflow-x-auto">
          <table className="p-tabla fichas">
            <caption className="sr-only">Balance por mes</caption>
            <thead><tr><th>Mes</th>{columnas.map(([clave, titulo]) => <th key={clave} className="num">{titulo}</th>)}<th>Cierre</th></tr></thead>
            <tbody>
              {visibles.map((m) => (
                <tr key={m.mes}>
                  <td className="font-semibold first-letter:uppercase">{nombreMes(m.mes)}</td>
                  {columnas.map(([clave, titulo]) => <td key={clave} data-titulo={titulo} className={`num ${clave === 'resultado' ? 'font-semibold' : ''} ${clave === 'resultado' && m.resultado < 0 ? 'text-[color:var(--p-mal)]' : ''}`}>{dinero(m[clave])}</td>)}
                  <td>
                    {m.cerrado && <button type="button" className="p-boton claro fino" title={`Lo cerró ${m.cerrado_por}`} onClick={() => cambiar(m.mes, true)}><Icono nombre="candado" tamano={16} />Reabrir</button>}
                    {m.cerrable && <button type="button" className="p-boton claro fino" onClick={() => cambiar(m.mes, false)}>Cerrar mes</button>}
                    {!m.cerrado && !m.cerrable && <span className="text-[color:var(--p-gris)]">En curso</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>}
      </div>
    </>
  );
}
