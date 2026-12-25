import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { usePanel } from '../contexto';
import { Carga, Encabezado, Vacio, Valor } from '../piezas/Basicas';
import Icono from '../piezas/Icono';

/** Registros por etapa. Cada tarjeta trae del servidor los pasos que admite. */
export default function Tablero() {
  const { raiz, tablero, modulos, estados, pedir, avisar, confirmar, refrescar } = usePanel();
  const [params, setParams] = useSearchParams();
  const tableros = Object.keys(tablero).filter((clave) => !modulos[clave].oculto);
  const clave = tableros.includes(params.get('ver')) ? params.get('ver') : tableros[0];
  const { etapas, consulta, tarjeta, preparar } = tablero[clave];
  const modulo = modulos[clave];
  const [leido, setLeido] = useState({});
  const [error, setError] = useState(null);
  const [arrastrada, setArrastrada] = useState(null);
  const [encima, setEncima] = useState(null);
  const [vuelta, setVuelta] = useState(0);
  const recargar = useCallback(() => setVuelta((n) => n + 1), []);

  useEffect(() => {
    let vigente = true;
    Promise.all(etapas.map((estado) => pedir(`${clave}?estado=${estado}&filas=12&${consulta}`)))
      .then((listas) => { if (vigente) { setLeido({ clave, listas }); setError(null); } })
      .catch((fallo) => vigente && setError(fallo.message));
    return () => { vigente = false; };
  }, [clave, etapas, consulta, pedir, vuelta]);

  const mover = async (fila, estado) => {
    setArrastrada(null);
    setEncima(null);
    const cuerpo = preparar ? await preparar(estado, confirmar) : { estado };
    if (!cuerpo) return;
    try {
      await pedir(`${clave}/${fila.id}/estado`, cuerpo);
      avisar(`${fila[modulo.nombre]}: ${estados[estado][0].toLowerCase()}`);
      refrescar();
    } catch (fallo) { avisar(fallo.message, 'mal'); }
    recargar();
  };
  const listas = leido.clave === clave ? leido.listas : null;

  return (
    <>
      <Encabezado miga={[['Tablero']]} titulo="Tablero de" resalte={modulo.titulo.toLowerCase()} subtitulo="Arrastra una tarjeta a su nueva etapa o usa su botón." icono="tablero">
        <button type="button" className="p-boton" onClick={recargar}><Icono nombre="actualizar" />Actualizar</button>
        <Link to={`${raiz}/${clave}`} className="p-boton fuerte"><Icono nombre={modulo.icono} />Ver la lista</Link>
      </Encabezado>
      {tableros.length > 1 && (
        <div className="p-pestanas" role="group" aria-label="Tablero">
          {tableros.map((t) => <button key={t} type="button" className="p-pestana" aria-pressed={t === clave} onClick={() => setParams({ ver: t }, { replace: true })}><Icono nombre={modulos[t].icono} tamano={17} />{modulos[t].titulo}</button>)}
        </div>
      )}
      {error && <Vacio titulo="No se pudo cargar">{error}. <button type="button" className="underline" onClick={recargar}>Reintentar</button></Vacio>}
      {!listas && !error && <Carga alto={520} />}
      {listas && !error && (
        <div className="p-tablero" style={{ '--p-etapas': etapas.length }}>
          {etapas.map((estado, i) => {
            const admite = arrastrada?.pasos.includes(estado);
            return (
              <section key={estado} aria-label={estados[estado][0]} className={`p-etapa ${admite ? 'admite' : ''} ${admite && encima === estado ? 'encima' : ''}`}
                onDragOver={(e) => { if (admite) { e.preventDefault(); setEncima(estado); } }} onDragLeave={() => setEncima(null)} onDrop={(e) => { e.preventDefault(); if (admite) mover(arrastrada, estado); }}>
                <header><i className={`t-${estados[estado][1]}`} /><h2>{estados[estado][0]}</h2><span className="p-cuenta">{listas[i].total}</span></header>
                {listas[i].filas.map((fila, n) => (
                  <article key={fila.id} className="p-tarjeta" style={{ animationDelay: `${Math.min(n, 8) * 35}ms` }} draggable={!modulo.soloLectura && fila.pasos.length > 0} onDragStart={(e) => { e.dataTransfer.setData('text/plain', fila.id); e.dataTransfer.effectAllowed = 'move'; setArrastrada(fila); }} onDragEnd={() => { setArrastrada(null); setEncima(null); }}>
                    <Link to={`${raiz}/${clave}/${fila.id}`} className="font-semibold hover:underline" draggable={false}>{fila[tarjeta.titulo]}</Link>
                    <dl>{tarjeta.datos.filter((d) => fila[d.clave]).map((d) => <div key={d.clave}><dt className="sr-only">{d.titulo}</dt><dd><Valor tipo={d.tipo} valor={d.textos ? d.textos[fila[d.clave]] : fila[d.clave]} /></dd></div>)}</dl>
                    {!modulo.soloLectura && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {fila.pasos.filter((p) => etapas.includes(p)).map((paso) => <button key={paso} type="button" className="p-boton claro fino" onClick={() => mover(fila, paso)}>Marcar como {estados[paso][0].toLowerCase()}</button>)}
                      </div>
                    )}
                  </article>
                ))}
                {!listas[i].filas.length && <p className="px-1 py-6 text-center text-[color:var(--p-gris)]">Nada en esta etapa</p>}
                {listas[i].total > listas[i].filas.length && <Link to={`${raiz}/${clave}?estado=${estado}`} className="block py-2 text-center underline underline-offset-4">Ver los {listas[i].total}</Link>}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
