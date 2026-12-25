import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { usePanel } from '../contexto';
import { dinero, fecha, fechaHora, iniciales, numero } from '../formato';
import Icono from './Icono';

export function Insignia({ estado }) {
  const { estados } = usePanel();
  const [texto, tono] = estados[estado] ?? [estado, ''];
  return <span className={`p-insignia t-${tono}`}>{texto}</span>;
}

export function Encabezado({ miga = [], titulo, resalte, subtitulo, icono, children }) {
  const { raiz } = usePanel();
  return (
    <header className="p-heroe">
      {icono && <span className="p-solo-ancho grid h-16 w-16 flex-none place-items-center bg-white/10"><Icono nombre={icono} tamano={30} /></span>}
      <div className="min-w-0 flex-1 basis-72">
        <nav aria-label="Ruta" className="p-miga p-no-imprime">
          <Link to={raiz}>Inicio</Link>
          {miga.map(([texto, ruta]) => <span key={texto}>/ {ruta ? <Link to={`${raiz}/${ruta}`}>{texto}</Link> : texto}</span>)}
        </nav>
        <h1 className="mt-1">{titulo} {resalte && <em>{resalte}</em>}</h1>
        {subtitulo && <p className="mt-1.5">{subtitulo}</p>}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </header>
  );
}

/** Tarjeta de cifra con su parte del total en un anillo. */
export function Cifra({ titulo, valor, parte, tono, orden = 0, onClick, children }) {
  const Etiqueta = onClick ? 'button' : 'div';
  return (
    <Etiqueta className="p-kpi" type={onClick ? 'button' : undefined} onClick={onClick} style={{ '--p-tono': tono && `var(--p-${tono})`, animationDelay: `${orden * 60}ms` }}>
      <span className="min-w-0">
        <span className="block">{titulo}</span>
        <strong className="text-[color:var(--p-tinta)]">{valor}</strong>
        {children}
      </span>
      {parte !== undefined && <Anillo parte={parte} />}
    </Etiqueta>
  );
}

function Anillo({ parte }) {
  const valor = Math.max(0, Math.min(100, Math.round(parte) || 0));
  return (
    <svg viewBox="0 0 48 48" width="52" height="52" className="p-anillo flex-none" role="img" aria-label={`${valor} % del total`}>
      <circle cx="24" cy="24" r="20" fill="none" stroke="var(--p-suave)" strokeWidth="5" />
      <circle cx="24" cy="24" r="20" fill="none" stroke="var(--p-tono, var(--p-marca))" strokeWidth="5" pathLength="100" strokeDasharray={`${valor} 100`} transform="rotate(-90 24 24)" />
      <text x="24" y="28.5" textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">{valor}%</text>
    </svg>
  );
}

/** Un valor según el tipo de su columna. */
export function Valor({ tipo, valor, fila }) {
  if (tipo === 'estado') return <Insignia estado={valor} />;
  if (tipo === 'si') return valor ? 'Sí' : 'No';
  if (tipo === 'nota') return <span role="img" aria-label={`${valor} de 5`} className="whitespace-nowrap text-[color:var(--p-espera)]">{'★'.repeat(valor)}<span className="opacity-30">{'★'.repeat(5 - valor)}</span></span>;
  if (valor === null || valor === undefined || valor === '') return <span className="text-[color:var(--p-gris)]">Sin dato</span>;
  if (tipo === 'dinero') return dinero(valor);
  if (tipo === 'numero') return numero(valor);
  if (tipo === 'fecha') return fecha(valor);
  if (tipo === 'momento') return fechaHora(valor);
  if (tipo === 'color') return <span className="inline-flex items-center gap-2"><i className="h-4 w-4 rounded-full border border-[color:var(--p-borde)]" style={{ background: fila.tono }} />{valor}</span>;
  if (tipo === 'largo') return <span className="line-clamp-2 max-w-sm">{valor}</span>;
  return valor;
}

/** Diálogo nativo: atrapa el foco y se cierra con Escape. */
export function Dialogo({ titulo, alCerrar, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialogo = ref.current;
    dialogo.showModal();
    dialogo.querySelector('input, textarea')?.focus();
    return () => dialogo.close();
  }, []);
  return (
    <dialog ref={ref} className="p-dialogo" aria-label={titulo} onCancel={(e) => { e.preventDefault(); alCerrar(); }} onMouseDown={(e) => e.target === ref.current && alCerrar()}>
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-2xl leading-tight">{titulo}</h2>
        <button type="button" className="p-accion" aria-label="Cerrar" onClick={alCerrar}><Icono nombre="cerrar" /></button>
      </div>
      <div className="mt-4">{children}</div>
    </dialog>
  );
}

export const Persona = ({ nombre }) => <span className="p-inicial" aria-hidden="true">{iniciales(nombre)}</span>;

export function Historial({ filas }) {
  const { acciones, estados } = usePanel();
  // El detalle guarda claves («pending > processing»): se traducen al mostrarlas.
  const leer = (texto) => String(texto || '').replace(/^([a-z_]+) > ([a-z_]+)/, (_, antes, ahora) => `${estados[antes]?.[0] ?? antes} → ${estados[ahora]?.[0] ?? ahora}`);
  if (!filas.length) return <p className="text-[color:var(--p-gris)]">Todavía no hay cambios registrados.</p>;
  return (
    <ol className="p-linea-tiempo">
      {filas.map((fila, indice) => (
        <li key={indice}>
          <p><b className="font-semibold">{acciones[fila.accion] ?? fila.accion}</b> por {fila.persona}</p>
          {fila.detalle && <p>{leer(fila.detalle)}</p>}
          <p className="text-sm text-[color:var(--p-gris)]">{fechaHora(fila.fecha)}</p>
        </li>
      ))}
    </ol>
  );
}

export function Carga({ alto = 320 }) {
  return <div role="status" aria-label="Cargando" className="p-hueso" style={{ height: alto }} />;
}

export function Vacio({ titulo, children }) {
  return (
    <div className="p-carta grid justify-items-center gap-2 py-14 text-center">
      <span className="p-cuadro suave !h-14 !w-14"><Icono nombre="carpeta" tamano={28} /></span>
      <h2 className="mt-2">{titulo}</h2>
      <div className="max-w-md text-[color:var(--p-gris)]">{children}</div>
    </div>
  );
}
