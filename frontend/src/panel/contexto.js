import { createContext, useCallback, useContext, useEffect, useState } from 'react';

export const PanelContexto = createContext(null);
export const usePanel = () => useContext(PanelContexto);

/** Lee una ruta del panel y la vuelve a pedir al cambiar o al llamar a `recargar`. */
export function useLectura(ruta) {
  const { pedir } = usePanel();
  const [vuelta, setVuelta] = useState(0);
  const clave = `${ruta}#${vuelta}`;
  const [leido, setLeido] = useState({ clave: null, datos: null, error: null });

  useEffect(() => {
    let vigente = true;
    pedir(ruta)
      .then((datos) => vigente && setLeido({ clave, datos, error: null }))
      .catch((error) => vigente && setLeido({ clave, datos: null, error: error.message }));
    return () => { vigente = false; };
  }, [pedir, ruta, clave]);

  const recargar = useCallback(() => setVuelta((n) => n + 1), []);
  return { ...leido, cargando: leido.clave !== clave, recargar };
}
