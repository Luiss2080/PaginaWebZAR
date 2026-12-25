import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useLectura, usePanel } from '../contexto';
import { aCsv, descargar, dia, numero } from '../formato';
import Icono from '../piezas/Icono';
import { Carga, Cifra, Encabezado, Vacio } from '../piezas/Basicas';
import Tabla from '../piezas/Tabla';

const TAMANOS = [10, 20, 50];

export default function Lista({ clave }) {
  const { raiz, modulos, estados, opciones, pedir, avisar, confirmar, refrescar } = usePanel();
  const modulo = modulos[clave];
  const [params, setParams] = useSearchParams();
  const navegar = useNavigate();
  const consulta = new URLSearchParams(params);
  if (!consulta.has('filas')) consulta.set('filas', '10');
  if (!consulta.has('orden') && modulo.orden) { consulta.set('orden', modulo.orden[0]); consulta.set('sentido', modulo.orden[1]); }
  const { datos, error, cargando, recargar } = useLectura(`${clave}?${consulta}`);
  const [texto, setTexto] = useState(params.get('q') ?? '');
  const [bajando, setBajando] = useState(false);

  const poner = (cambios) => setParams((previos) => {
    const nuevos = new URLSearchParams(previos);
    if (!('pagina' in cambios)) nuevos.delete('pagina');
    Object.entries(cambios).forEach(([k, v]) => (v === '' || v === null ? nuevos.delete(k) : nuevos.set(k, v)));
    return nuevos;
  }, { replace: true });

  // La búsqueda espera a que se deje de escribir.
  useEffect(() => {
    if (texto === (params.get('q') ?? '')) return undefined;
    const espera = setTimeout(() => poner({ q: texto }), 350);
    return () => clearTimeout(espera);
  });

  const eliminar = async (fila) => {
    const nombre = fila[modulo.nombre] ?? `#${fila.id}`;
    if (!(await confirmar({ titulo: modulo.ocultar ? `Ocultar ${modulo.singular}` : `Eliminar ${modulo.singular}`, texto: modulo.ocultar ? `«${nombre}» dejará de verse en la tienda. Puedes volver a mostrarla cuando quieras.` : `«${nombre}» se eliminará y no se puede deshacer.`, boton: modulo.ocultar ? 'Ocultar' : 'Eliminar', peligro: true }))) return;
    try {
      await pedir(`${clave}/${fila.id}/eliminar`, {});
      avisar(modulo.ocultar ? 'Ocultada de la tienda' : 'Registro eliminado');
      recargar();
      refrescar();
    } catch (fallo) { avisar(fallo.message, 'mal'); }
  };

  const exportar = async () => {
    setBajando(true);
    try {
      const filas = [];
      for (let pagina = 1, paginas = 1; pagina <= paginas; pagina += 1) {
        const q = new URLSearchParams(consulta);
        q.set('filas', '500');
        q.set('pagina', pagina);
        const parte = await pedir(`${clave}?${q}`);
        paginas = parte.paginas;
        filas.push(...parte.filas);
      }
      const columnas = modulo.columnas.filter((c) => c.tipo !== 'acciones').map((c) => ({ clave: c.clave, titulo: c.titulo }));
      descargar(`${clave}-${dia()}.csv`, aCsv(filas.map((f) => ({ ...f, estado: estados[f.estado]?.[0] ?? f.estado })), columnas));
      avisar(`${numero(filas.length)} registros exportados`);
    } catch (fallo) { avisar(fallo.message, 'mal'); }
    setBajando(false);
  };

  const resumen = datos?.resumen;
  const hayFiltros = [...params.keys()].some((k) => !['orden', 'sentido', 'filas', 'pagina'].includes(k));
  const cifras = [['', modulo.total ?? 'Total'], ...modulo.estados.slice(0, 3).map((e) => [e, modulo.plurales?.[e] ?? estados[e]?.[0] ?? e])];

  return (
    <>
      <Encabezado miga={[[modulo.grupo], [modulo.titulo]]} titulo={modulo.encabezado[0]} resalte={modulo.encabezado[1]} subtitulo={modulo.subtitulo} icono={modulo.icono}>
        <button type="button" className="p-boton" onClick={exportar} disabled={bajando}><Icono nombre="descargar" />{bajando ? 'Exportando…' : 'Exportar'}</button>
        <button type="button" className="p-boton" onClick={() => { recargar(); refrescar(); }}><Icono nombre="actualizar" />Actualizar</button>
        {modulo.enlace && !modulo.soloLectura && <Link to={`${raiz}/${modulo.enlace[1]}`} className="p-boton fuerte"><Icono nombre="mas" />{modulo.enlace[0]}</Link>}
        {modulo.alta && <Link to={`${raiz}/${clave}/nuevo`} className="p-boton fuerte"><Icono nombre="mas" />{modulo.alta}</Link>}
      </Encabezado>

      <div className="p-kpis">
        {modulo.cifras ? datos && modulo.cifras(datos).map(([titulo, valor, tono], i) => <Cifra key={titulo} orden={i} titulo={titulo} valor={valor} tono={tono} />) : cifras.map(([estado, titulo], i) => (
          <Cifra key={titulo} orden={i} titulo={titulo} tono={estado ? estados[estado]?.[1] : undefined} valor={numero(estado ? resumen?.[estado] ?? 0 : resumen?.total ?? 0)} parte={estado ? ((resumen?.[estado] ?? 0) / (resumen?.total || 1)) * 100 : undefined} onClick={() => poner({ estado })} />
        ))}
      </div>

      <form role="search" className="p-carta flex flex-wrap items-end gap-3 !p-4" onSubmit={(e) => { e.preventDefault(); poner({ q: texto }); }}>
        <label className="min-w-0 flex-[2] basis-56"><span className="p-etiqueta">Buscar</span><input type="search" className="p-campo" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={modulo.busca} /></label>
        {modulo.filtros?.map((filtro) => (
          <label key={filtro.clave} className="flex-1 basis-40"><span className="p-etiqueta">{filtro.titulo}</span>
            <select className="p-campo" value={params.get(filtro.clave) ?? ''} onChange={(e) => poner({ [filtro.clave]: e.target.value })}>
              <option value="">Todo</option>
              {(filtro.opciones ?? (opciones[filtro.origen] ?? []).map((o) => [o.valor_id, o.texto])).map(([valor, nombre]) => <option key={valor} value={valor}>{nombre}</option>)}
            </select>
          </label>
        ))}
        {modulo.porFecha && [['desde', 'Desde'], ['hasta', 'Hasta']].map(([k, nombre]) => (
          <label key={k} className="flex-1 basis-36"><span className="p-etiqueta">{nombre}</span><input type="date" className="p-campo" value={params.get(k) ?? ''} onChange={(e) => poner({ [k]: e.target.value })} /></label>
        ))}
        {hayFiltros && <button type="button" className="p-boton claro" onClick={() => { setTexto(''); setParams({}, { replace: true }); }}>Limpiar</button>}
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="p-pestanas" role="group" aria-label="Estado">
          {['', ...modulo.estados].map((estado) => (
            <button key={estado} type="button" className="p-pestana" aria-pressed={(params.get('estado') ?? '') === estado} onClick={() => poner({ estado })}>
              {estado ? estados[estado]?.[0] : 'Todo'}<i>{resumen ? resumen[estado || 'total'] ?? 0 : '…'}</i>
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm">Filas<select className="p-campo !min-h-9 !w-auto !py-1" value={consulta.get('filas')} onChange={(e) => poner({ filas: e.target.value })}>{TAMANOS.map((n) => <option key={n}>{n}</option>)}</select></label>
      </div>

      {error && <Vacio titulo="No se pudo cargar">{error}. <button type="button" className="underline" onClick={recargar}>Reintentar</button></Vacio>}
      {!datos && !error && <Carga alto={420} />}
      {datos && !datos.filas.length && <Vacio titulo={hayFiltros ? 'Nada coincide con el filtro' : `Todavía no hay ${modulo.titulo.toLowerCase()}`}>{hayFiltros ? 'Prueba con otra palabra o quita algún filtro.' : modulo.vacio}</Vacio>}
      {datos?.filas.length > 0 && (
        <div className={`transition-opacity ${cargando ? 'opacity-60' : ''}`} aria-busy={cargando}>
          <Tabla modulo={{ ...modulo, clave }} filas={datos.filas} orden={[consulta.get('orden'), consulta.get('sentido')]} ordenar={(orden, sentido) => poner({ orden, sentido })} abrir={(fila) => navegar(`${raiz}/${clave}/${fila.id}`)} eliminar={eliminar} />
          <Paginas {...datos} porPagina={Number(consulta.get('filas'))} ir={(pagina) => poner({ pagina })} />
        </div>
      )}
    </>
  );
}

function Paginas({ total, pagina, paginas, porPagina, ir }) {
  const desde = (pagina - 1) * porPagina + 1;
  return (
    <nav aria-label="Páginas" className="mt-3 flex flex-wrap items-center justify-between gap-3">
      <p className="text-[color:var(--p-gris)]">Del {numero(desde)} al {numero(Math.min(total, desde + porPagina - 1))} de {numero(total)}</p>
      {paginas > 1 && (
        <div className="flex items-center gap-2">
          <button type="button" className="p-boton claro fino" disabled={pagina <= 1} onClick={() => ir(pagina - 1)}>Anterior</button>
          <span>{pagina} de {paginas}</span>
          <button type="button" className="p-boton claro fino" disabled={pagina >= paginas} onClick={() => ir(pagina + 1)}>Siguiente</button>
        </div>
      )}
    </nav>
  );
}
