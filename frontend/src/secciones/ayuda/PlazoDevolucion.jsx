import { useState } from 'react';
import { TIENDA } from '../../datos/tienda';
import { diasParaDevolver, formatearFecha } from '../../utils/formato';

function fechaLimite(fecha) {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  return formatearFecha(new Date(anio, mes - 1, dia + TIENDA.diasDevolucion).toISOString());
}

export default function PlazoDevolucion() {
  const [fecha, setFecha] = useState('');
  const dias = diasParaDevolver(fecha, TIENDA.diasDevolucion);

  return (
    <div>
      <label htmlFor="fecha-entrega" className="text-lg">¿Qué día recibiste el pedido?</label>
      <input
        id="fecha-entrega"
        type="date"
        value={fecha}
        onChange={(evento) => setFecha(evento.target.value)}
        className="campo mt-3 min-h-14 text-lg"
      />

      <div aria-live="polite" className="mt-6 min-h-32 bg-tinta px-6 py-6 text-blanco">
        {!fecha && <p className="text-lg">Elige la fecha y te decimos hasta cuándo puedes devolverlo.</p>}
        {fecha && dias === null && <p className="text-lg">Esa fecha todavía no ha llegado. Revisa el día.</p>}
        {dias !== null && dias >= 0 && (
          <>
            <p className="font-titulo text-4xl">
              {dias === 0 ? 'Hoy es el último día' : `Te quedan ${dias} ${dias === 1 ? 'día' : 'días'}`}
            </p>
            <p className="mt-2 text-blanco/80">Puedes devolverlo hasta el {fechaLimite(fecha)}.</p>
          </>
        )}
        {dias !== null && dias < 0 && (
          <>
            <p className="font-titulo text-4xl">El plazo terminó</p>
            <p className="mt-2 text-blanco/80">
              Venció el {fechaLimite(fecha)}. Si la prenda tiene un defecto, escríbenos igualmente.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
