import { TABLAS } from '../../utils/tallas';

const NOMBRES = { mujer: 'Mujer', hombre: 'Hombre', ninos: 'Niños' };

export default function TablaTallas() {
  return (
    <div className="grid gap-12 lg:grid-cols-3 lg:gap-8">
      {Object.entries(TABLAS).map(([tipo, { medidas, filas }]) => (
        <table key={tipo} className="w-full self-start text-center">
          <caption className="pb-4 text-left font-titulo text-3xl">{NOMBRES[tipo]}</caption>
          <thead>
            <tr className="bg-tinta text-blanco">
              {['Talla', 'Europea', ...medidas].map((titulo) => (
                <th key={titulo} scope="col" className="px-2 py-3 font-medium first-letter:uppercase">
                  {titulo}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filas.map((fila) => (
              <tr key={fila.talla} className="even:bg-gris">
                <th scope="row" className="px-2 py-3 font-medium">{fila.talla}</th>
                <td className="px-2 py-3">{fila.europea}</td>
                {medidas.map((medida) => (
                  <td key={medida} className="px-2 py-3">{fila[medida]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </div>
  );
}
