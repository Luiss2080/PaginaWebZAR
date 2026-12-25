export default function Interruptor({ id, valor, poner, disabled, etiqueta, children }) {
  return (
    <label className={`flex min-h-[42px] items-center gap-3 ${disabled ? 'opacity-40' : 'cursor-pointer'}`}>
      <input id={id} type="checkbox" role="switch" checked={valor} disabled={disabled} aria-label={etiqueta} onChange={(e) => poner(e.target.checked)} className="peer sr-only" />
      <span aria-hidden="true" className="relative h-6 w-11 flex-none rounded-full bg-[color:var(--p-borde)] transition-colors after:absolute after:left-[3px] after:top-[3px] after:h-[18px] after:w-[18px] after:rounded-full after:bg-white after:transition-transform peer-checked:bg-[color:var(--p-acento)] peer-checked:after:translate-x-5 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2" />
      {children && <span className="font-medium">{children}</span>}
    </label>
  );
}
