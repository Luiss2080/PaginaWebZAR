import { useState } from 'react';
import { fecha, tope } from '../formato';

const ALTO = 330;
const PIE = 28;
const MARGEN = 62;

/** Área de una sola serie con lectura al pasar el cursor o con las flechas del teclado. */
export function Area({ puntos, clave, formato, titulo }) {
  const [activo, setActivo] = useState(null);
  const [ANCHO] = useState(() => (window.innerWidth < 700 ? 430 : 760));
  const techo = tope(Math.max(...puntos.map((p) => Number(p[clave]))));
  const x = (i) => MARGEN + (i * (ANCHO - MARGEN - 12)) / Math.max(1, puntos.length - 1);
  const y = (v) => 14 + (1 - v / techo) * (ALTO - PIE - 14);
  const linea = puntos.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p[clave]).toFixed(1)}`).join('');
  const paso = Math.max(1, Math.ceil(puntos.length / (ANCHO < 700 ? 4 : 6)));
  const mover = (evento) => {
    const caja = evento.currentTarget.getBoundingClientRect();
    const px = ((evento.clientX - caja.left) / caja.width) * ANCHO;
    setActivo(Math.max(0, Math.min(puntos.length - 1, Math.round(((px - MARGEN) / (ANCHO - MARGEN - 12)) * (puntos.length - 1)))));
  };
  const teclas = (evento) => {
    const cambio = { ArrowLeft: -1, ArrowRight: 1 }[evento.key];
    if (!cambio) return;
    evento.preventDefault();
    setActivo((previo) => Math.max(0, Math.min(puntos.length - 1, (previo ?? puntos.length) + cambio)));
  };
  const punto = activo === null ? null : puntos[activo];

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} className="block w-full touch-pan-y" role="img" aria-label={titulo} tabIndex={0} onPointerMove={mover} onPointerLeave={() => setActivo(null)} onKeyDown={teclas} onBlur={() => setActivo(null)}>
        {[0, 0.5, 1].map((parte) => (
          <g key={parte}>
            <line x1={MARGEN} x2={ANCHO - 12} y1={y(techo * parte)} y2={y(techo * parte)} stroke="var(--p-borde)" />
            <text x={MARGEN - 10} y={y(techo * parte) + 4} textAnchor="end" fontSize="12.5" fill="var(--p-gris)">{formato(techo * parte, true)}</text>
          </g>
        ))}
        {puntos.map((p, i) => (i % paso === 0 && (puntos.length - 1 - i >= paso / 2 || i === puntos.length - 1) ? (
          <text key={p.dia} x={x(i)} y={ALTO - 7} textAnchor={i === 0 ? 'start' : 'middle'} fontSize="12.5" fill="var(--p-gris)">{fecha(p.dia, { day: 'numeric', month: 'short' })}</text>
        ) : null))}
        <path d={`${linea}L${x(puntos.length - 1)} ${y(0)}L${x(0)} ${y(0)}Z`} fill="var(--p-acento)" opacity="0.1" />
        <path key={clave + puntos.length} d={linea} pathLength="1" className="p-trazo" fill="none" stroke="var(--p-acento)" strokeWidth="2.2" strokeLinejoin="round" />
        {punto && (
          <g>
            <line x1={x(activo)} x2={x(activo)} y1="10" y2={y(0)} stroke="var(--p-gris)" strokeDasharray="3 3" />
            <circle cx={x(activo)} cy={y(punto[clave])} r="5" fill="var(--p-acento)" stroke="var(--p-carta)" strokeWidth="2.5" />
          </g>
        )}
      </svg>
      {punto && (
        <p role="status" className="pointer-events-none absolute top-0 z-10 whitespace-nowrap bg-[color:var(--p-marca)] px-3 py-2 text-sm text-white" style={{ left: `${(x(activo) / ANCHO) * 100}%`, transform: `translateX(${activo > puntos.length / 2 ? '-108%' : '8%'})` }}>
          {fecha(punto.dia)}<br /><b className="text-base font-semibold">{formato(punto[clave])}</b>
        </p>
      )}
    </div>
  );
}

/** Barras horizontales ordenadas: un solo tono, valor escrito siempre. */
export function Barras({ filas, clave, formato }) {
  const maximo = Math.max(...filas.map((f) => Number(f[clave])), 1);
  return (
    <ul className="grid grid-cols-1 gap-3.5">
      {filas.map((fila, i) => (
        <li key={fila.nombre}>
          <div className="flex justify-between gap-3"><span className="p-corte">{fila.nombre || 'Sin dato'}</span><b className="flex-none font-semibold">{formato(fila[clave])}</b></div>
          <div className="mt-1 h-2 bg-[color:var(--p-suave)]"><div className="p-crece h-full rounded-r bg-[color:var(--p-acento)]" style={{ width: `${(fila[clave] / maximo) * 100}%`, animationDelay: `${i * 60}ms` }} /></div>
        </li>
      ))}
    </ul>
  );
}

/** Dos series por grupo, con lectura al pasar el cursor o enfocar. La tabla de la página lleva todas las cifras. */
export function Columnas({ grupos, series, formato }) {
  const [activo, setActivo] = useState(null);
  const techo = tope(Math.max(...grupos.flatMap((g) => g.valores)));
  const grupo = activo === null ? null : grupos[activo];
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <ul className="flex gap-5">{series.map(([nombre, color]) => <li key={nombre} className="flex items-center gap-2"><i className="h-3 w-3" style={{ background: color }} />{nombre}</li>)}</ul>
        <p role="status" className="min-h-[1.5em] text-[color:var(--p-gris)]">{grupo ? <><b className="font-semibold text-[color:var(--p-tinta)] first-letter:uppercase">{grupo.nombre}</b>: {series.map(([nombre], i) => `${nombre.toLowerCase()} ${formato(grupo.valores[i])}`).join(', ')}</> : `Tope del gráfico: ${formato(techo)}`}</p>
      </div>
      <div className="p-columnas" onPointerLeave={() => setActivo(null)}>
        {grupos.map((g, i) => (
          <button key={g.clave} type="button" aria-label={`${g.nombre}: ${series.map(([nombre], n) => `${nombre} ${formato(g.valores[n])}`).join(', ')}`} onPointerEnter={() => setActivo(i)} onFocus={() => setActivo(i)} onBlur={() => setActivo(null)}>
            <span>{g.valores.map((v, n) => <i key={series[n][0]} style={{ height: `${(v / techo) * 100}%`, background: series[n][1], animationDelay: `${i * 35}ms` }} />)}</span>
            {g.corto}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Reparto por estado. La leyenda lleva nombre y cifra: el color nunca va solo. */
export function Dona({ partes, centro, alElegir }) {
  const total = partes.reduce((suma, p) => suma + p.cantidad, 0);
  const [activa, setActiva] = useState(null);
  const visible = partes.find((p) => p.clave === activa);
  const arcos = partes.filter((p) => p.cantidad > 0).map((p, i, lista) => ({ ...p, largo: (p.cantidad / total) * 100, inicio: (lista.slice(0, i).reduce((s, q) => s + q.cantidad, 0) / total) * 100 }));
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <svg viewBox="0 0 160 160" width="176" height="176" role="img" aria-label={partes.map((p) => `${p.nombre}: ${p.cantidad}`).join(', ')}>
        <circle cx="80" cy="80" r="62" fill="none" stroke="var(--p-suave)" strokeWidth="18" />
        {arcos.map((p) => (
          <circle key={p.clave} cx="80" cy="80" r="62" fill="none" stroke={p.color} strokeWidth={activa === p.clave ? 23 : 18} pathLength="100" strokeDasharray={`${Math.max(0.5, p.largo - (p.largo < 100 ? 0.8 : 0))} 100`} strokeDashoffset={-p.inicio} transform="rotate(-90 80 80)" className="transition-all duration-200" onPointerEnter={() => setActiva(p.clave)} onPointerLeave={() => setActiva(null)} />
        ))}
        <text x="80" y="82" textAnchor="middle" fontSize="30" fontWeight="600" fill="currentColor">{visible ? visible.cantidad : total}</text>
        <text x="80" y="101" textAnchor="middle" fontSize="12.5" fill="var(--p-gris)">{visible ? visible.nombre : centro}</text>
      </svg>
      <ul className="min-w-[180px] flex-1">
        {partes.map((p) => (
          <li key={p.clave}>
            <button type="button" onClick={() => alElegir(p.clave)} onPointerEnter={() => setActiva(p.clave)} onPointerLeave={() => setActiva(null)} className="flex w-full items-center gap-3 px-2 py-1.5 text-left hover:bg-[color:var(--p-suave)]">
              <i className="h-3 w-3 flex-none" style={{ background: p.color }} />{p.nombre}<b className="ml-auto font-semibold">{p.cantidad}</b>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
