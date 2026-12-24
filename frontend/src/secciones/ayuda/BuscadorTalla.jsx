import { useState } from 'react';
import { recomendarTalla, TABLAS } from '../../utils/tallas';

const TIPOS = [
  ['mujer', 'Mujer'],
  ['hombre', 'Hombre'],
  ['ninos', 'Niños'],
];
const COMO_MEDIR = {
  pecho: 'Por la parte más ancha',
  cintura: 'Por la parte más estrecha',
  cadera: 'Con los pies juntos',
  estatura: 'De pie y sin zapatos',
};
const mayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

export default function BuscadorTalla({ tipoInicial = 'mujer', alElegir }) {
  const [tipo, setTipo] = useState(tipoInicial);
  const [medidas, setMedidas] = useState({});
  const tabla = TABLAS[tipo];
  const resultado = recomendarTalla(tipo, medidas);

  return (
    <div>
      {!alElegir && (
        <div role="group" aria-label="Para quién" className="grid grid-cols-3 gap-2">
          {TIPOS.map(([valor, texto]) => (
            <button
              key={valor}
              type="button"
              aria-pressed={tipo === valor}
              onClick={() => {
                setTipo(valor);
                setMedidas({});
              }}
              className="opcion bg-blanco"
            >
              {texto}
            </button>
          ))}
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {tabla.medidas.map((medida) => (
          <label key={medida} className="block">
            <span className="font-medium">{mayuscula(medida)} (cm)</span>
            <input
              type="number"
              inputMode="decimal"
              min="30"
              max="200"
              value={medidas[medida] ?? ''}
              onChange={(evento) =>
                setMedidas((previas) => ({ ...previas, [medida]: evento.target.value }))
              }
              className="campo mt-2 text-center text-xl"
            />
            <span className="mt-1.5 block text-[15px] text-gris-medio">{COMO_MEDIR[medida]}</span>
          </label>
        ))}
      </div>

      <div aria-live="polite" className="mt-8 min-h-28 bg-tinta px-6 py-6 text-blanco">
        {resultado.estado === 'incompleto' && (
          <p className="text-lg">
            {tabla.medidas.length === 1
              ? 'Escribe la estatura y te decimos la talla.'
              : `Escribe las ${tabla.medidas.length} medidas y te decimos la talla.`}
          </p>
        )}
        {resultado.estado === 'fuera' && (
          <p className="text-lg">
            Esas medidas no entran en nuestra tabla. Revisa que estén en centímetros o escríbenos y lo vemos contigo.
          </p>
        )}
        {resultado.estado === 'ok' && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-titulo text-4xl">Tu talla es {resultado.talla}</p>
              <p className="mt-2 text-blanco/80">
                Equivale a la {resultado.europea} europea.
                {resultado.holgada.length > 0 && ` Quedará algo suelta de ${resultado.holgada.join(' y ')}.`}
              </p>
            </div>
            {alElegir && (
              <button
                type="button"
                onClick={() => alElegir(resultado.talla)}
                className="min-h-12 bg-blanco px-6 font-medium text-tinta hover:bg-gris"
              >
                Usar esta talla
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
