import { X } from 'lucide-react';
import { useOverlayAccesible } from '../../servicios/accesibilidad';

function Grupo({ titulo, children }) {
  return (
    <fieldset className="py-6">
      <legend className="float-left mb-4 w-full text-lg font-medium">{titulo}</legend>
      <div className="clear-both flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

export default function PanelFiltros({
  abierto, cerrar, filtros, tallas, colores, marcas, total, alternarLista, actualizar, limpiar,
}) {
  const ref = useOverlayAccesible(abierto, cerrar);
  if (!abierto) return null;

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Filtros">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Cerrar filtros"
        onClick={cerrar}
        className="absolute inset-0 h-full w-full cursor-default bg-tinta/50"
      />
      <aside
        ref={ref}
        tabIndex={-1}
        className="panel-izquierdo absolute left-0 top-0 flex h-full w-full max-w-md flex-col bg-blanco outline-none"
      >
        <header className="flex items-center justify-between px-6 py-5">
          <h2 className="font-titulo text-3xl">Filtros</h2>
          <button type="button" onClick={cerrar} aria-label="Cerrar filtros" className="-mr-2 p-2">
            <X size={23} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6">
          <Grupo titulo="Talla">
            {tallas.map((talla) => (
              <button
                key={talla}
                type="button"
                aria-pressed={filtros.tallas.includes(talla)}
                onClick={() => alternarLista('talla', talla)}
                className="opcion"
              >
                {talla}
              </button>
            ))}
          </Grupo>
          <Grupo titulo="Color">
            {colores.map((color) => (
              <button
                key={color.nombre}
                type="button"
                aria-pressed={filtros.colores.includes(color.nombre)}
                onClick={() => alternarLista('color', color.nombre)}
                className="opcion gap-2"
              >
                <span
                  aria-hidden="true"
                  className="h-4 w-4 rounded-full border border-borde"
                  style={{ backgroundColor: color.hex }}
                />
                {color.nombre}
              </button>
            ))}
          </Grupo>
          <Grupo titulo="Línea">
            {marcas.map((marca) => (
              <button
                key={marca.slug}
                type="button"
                aria-pressed={filtros.marcas.includes(marca.slug)}
                onClick={() => alternarLista('marca', marca.slug)}
                className="opcion"
              >
                {marca.nombre}
              </button>
            ))}
          </Grupo>
          <Grupo titulo="Precio en euros">
            <input
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="Desde"
              aria-label="Precio mínimo"
              value={filtros.precioMin}
              onChange={(evento) => actualizar('min', evento.target.value)}
              className="campo flex-1 text-center"
            />
            <input
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="Hasta"
              aria-label="Precio máximo"
              value={filtros.precioMax}
              onChange={(evento) => actualizar('max', evento.target.value)}
              className="campo flex-1 text-center"
            />
          </Grupo>
        </div>

        <footer className="grid grid-cols-[auto_1fr] gap-3 p-6">
          <button type="button" onClick={limpiar} className="boton-secundario">Limpiar</button>
          <button type="button" onClick={cerrar} className="boton-primario">
            Ver {total} {total === 1 ? 'prenda' : 'prendas'}
          </button>
        </footer>
      </aside>
    </div>
  );
}
