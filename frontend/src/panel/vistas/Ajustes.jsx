import { useLectura, usePanel } from '../contexto';
import { Carga, Encabezado, Vacio } from '../piezas/Basicas';
import Formulario from '../piezas/Formulario';

export default function Ajustes() {
  const { ajustes, pedir, avisar, refrescar } = usePanel();
  const { datos, error } = useLectura('ajustes');
  const guardar = async (valores) => {
    await pedir('ajustes', valores);
    avisar('Ajustes guardados');
    refrescar();
  };
  return (
    <>
      <Encabezado miga={[['Administración'], ['Ajustes']]} titulo="Ajustes de la" resalte="tienda" subtitulo="Datos y reglas que usa la web." icono="ajustes" />
      {error ? <Vacio titulo="No disponible">{error}</Vacio> : datos ? <Formulario campos={ajustes} inicial={datos} guardar={guardar} boton="Guardar ajustes" /> : <Carga />}
    </>
  );
}
