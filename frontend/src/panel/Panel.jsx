import { useCallback, useEffect, useMemo, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import './panel.css';
import { PanelContexto } from './contexto';
import Barra from './marco/Barra';
import Buscador from './marco/Buscador';
import Lateral from './marco/Lateral';
import { Carga, Dialogo, Vacio } from './piezas/Basicas';
import Icono from './piezas/Icono';
import Ingreso from './vistas/Ingreso';
import Lista from './vistas/Lista';
import Ficha from './vistas/Ficha';
import Editar from './vistas/Editar';

const CLAVE_COMPACTO = 'panel-compacto';
const SIN_MODULO = { titulo: 'Panel', detalle: '', icono: 'inicio' };

/** Armazón común. `configuracion` aporta módulos, textos y vistas propias de cada panel. */
export default function Panel({ configuracion }) {
  const { api, raiz, modulos } = configuracion;
  const { pathname } = useLocation();
  const [yo, setYo] = useState(undefined);
  const [contadores, setContadores] = useState({});
  const [opciones, setOpciones] = useState({});
  const [avisos, setAvisos] = useState([]);
  const [pregunta, setPregunta] = useState(null);
  const [vuelta, setVuelta] = useState(0);
  const [menu, setMenu] = useState(false);
  const [buscador, setBuscador] = useState(false);
  const [compacto, setCompacto] = useState(() => window.localStorage.getItem(CLAVE_COMPACTO) === '1');

  const pedir = useCallback(async (ruta, cuerpo) => {
    try {
      return await api(ruta, cuerpo);
    } catch (error) {
      if (error.status === 401 && ruta !== 'ingresar') setYo(null);
      throw error;
    }
  }, [api]);

  const avisar = useCallback((texto, tipo = 'bien') => {
    const id = Math.random();
    setAvisos((previos) => [...previos.slice(-2), { id, texto, tipo }]);
    setTimeout(() => setAvisos((previos) => previos.filter((a) => a.id !== id)), 4200);
  }, []);

  /** Vuelve a leer contadores y listas de opciones tras un cambio. */
  const refrescar = useCallback(() => setVuelta((n) => n + 1), []);

  /** Pregunta antes de actuar. Con `motivo` devuelve el texto escrito; si se cancela, null. */
  const confirmar = useCallback((datos) => new Promise((resolver) => setPregunta({ ...datos, resolver })), []);
  const responder = (valor) => { pregunta.resolver(valor); setPregunta(null); };

  useEffect(() => {
    let vigente = true;
    api('sesion').then((datos) => vigente && setYo(datos)).catch(() => vigente && setYo(null));
    return () => { vigente = false; };
  }, [api]);
  const dentro = Boolean(yo);
  useEffect(() => {
    if (!dentro) return;
    api('contadores').then(setContadores).catch(() => {});
    api('opciones').then(setOpciones).catch(() => {});
  }, [dentro, vuelta, api]);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);
  useEffect(() => { window.localStorage.setItem(CLAVE_COMPACTO, compacto ? '1' : '0'); }, [compacto]);
  useEffect(() => {
    const atajo = (evento) => {
      if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === 'k') { evento.preventDefault(); setBuscador(true); }
    };
    window.addEventListener('keydown', atajo);
    return () => window.removeEventListener('keydown', atajo);
  }, []);

  const secciones = useMemo(() => configuracion.secciones
    .map((s) => ({ ...s, items: s.items.map((i) => ({ clave: i, ...configuracion.paginas[i], ...modulos[i] })).filter((i) => !i.solo || i.solo === yo?.rol) }))
    .filter((s) => s.items.length), [configuracion, modulos, yo]);

  const segmento = pathname.slice(raiz.length + 1).split('/')[0] || 'inicio';
  const actual = modulos[segmento] ?? configuracion.paginas[segmento] ?? SIN_MODULO;
  const titulo = `${actual.titulo} · Panel ${configuracion.marca.nombre}`;
  useEffect(() => { document.title = titulo; }, [titulo]);

  const valor = useMemo(() => ({
    ...configuracion, secciones, yo, contadores, opciones, pedir, avisar, confirmar, refrescar, setYo,
    salir: () => pedir('salir', {}).catch(() => {}).then(() => setYo(null)),
  }), [configuracion, secciones, yo, contadores, opciones, pedir, avisar, confirmar, refrescar]);

  if (yo === undefined) return <div className={`panel ${configuracion.tema ?? ''} grid place-items-center`}><div className="w-72"><Carga alto={90} /></div></div>;

  return (
    <PanelContexto.Provider value={valor}>
      <div className={`panel ${configuracion.tema ?? ''} ${compacto ? 'compacto' : ''}`}>
        {yo === null ? <Ingreso /> : (
          <>
            <span key={pathname} className="p-avance" aria-hidden="true" />
            <Lateral abierto={menu} cerrar={() => setMenu(false)} compacto={compacto} alternarCompacto={() => setCompacto((v) => !v)} />
            <div className="p-marco"><div className="p-contenido">
              <Barra actual={actual} abrirMenu={() => setMenu(true)} abrirBuscador={() => setBuscador(true)} />
              <main key={pathname} className="p-vista mt-4 grid gap-4">
                <Routes>
                  {configuracion.rutas.map(([ruta, Vista]) => <Route key={ruta} path={ruta} element={<Vista />} />)}
                  {secciones.flatMap((s) => s.items).filter((i) => modulos[i.clave]).flatMap(({ clave }) => [
                    <Route key={clave} path={clave} element={<Lista clave={clave} />} />,
                    <Route key={`${clave}-n`} path={`${clave}/nuevo`} element={<Editar clave={clave} />} />,
                    <Route key={`${clave}-f`} path={`${clave}/:id`} element={<Ficha clave={clave} />} />,
                    <Route key={`${clave}-e`} path={`${clave}/:id/editar`} element={<Editar clave={clave} />} />,
                  ])}
                  <Route path="*" element={<Vacio titulo="Esta sección no está disponible">Revisa la dirección o elige un módulo del menú.</Vacio>} />
                </Routes>
              </main>
            </div></div>
            {buscador && <Buscador cerrar={() => setBuscador(false)} />}
          </>
        )}
        {pregunta && <Pregunta {...pregunta} responder={responder} />}
        <div className="p-avisos" aria-live="polite">
          {avisos.map((a) => <p key={a.id} className={`p-aviso ${a.tipo}`}><Icono nombre={a.tipo === 'mal' ? 'alerta' : 'bien'} />{a.texto}</p>)}
        </div>
      </div>
    </PanelContexto.Provider>
  );
}

function Pregunta({ titulo, texto, boton = 'Confirmar', peligro, motivo, opcional, responder }) {
  const [escrito, setEscrito] = useState('');
  const falta = motivo && !opcional && !escrito.trim();
  return (
    <Dialogo titulo={titulo} alCerrar={() => responder(null)}>
      <form onSubmit={(e) => { e.preventDefault(); if (!falta) responder(motivo ? escrito.trim() : true); }}>
        {texto && <p className="mb-4">{texto}</p>}
        {motivo && <label className="block"><span className="p-etiqueta">{motivo}{opcional && ' (opcional)'}</span><textarea autoFocus rows={3} maxLength={250} className="p-campo" value={escrito} onChange={(e) => setEscrito(e.target.value)} /></label>}
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" className="p-boton claro" onClick={() => responder(null)}>Cancelar</button>
          <button type="submit" disabled={falta} className={`p-boton ${peligro ? 'mal' : ''}`}>{boton}</button>
        </div>
      </form>
    </Dialogo>
  );
}
