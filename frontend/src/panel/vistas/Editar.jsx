import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useLectura, usePanel } from '../contexto';
import { Carga, Encabezado, Vacio } from '../piezas/Basicas';
import Formulario from '../piezas/Formulario';

export default function Editar({ clave }) {
  const { id } = useParams();
  const { modulos } = usePanel();
  const [dados] = useSearchParams();
  const modulo = modulos[clave];
  if (!modulo.campos || (id ? modulo.sinEdicion : !modulo.alta)) return <Vacio titulo="Este módulo no se edita">Los registros llegan desde la tienda.</Vacio>;
  return id ? <Existente clave={clave} id={id} modulo={modulo} /> : <Hoja clave={clave} modulo={modulo} inicial={{ ...modulo.nuevo, ...Object.fromEntries(dados) }} />;
}

function Existente({ clave, id, modulo }) {
  const { datos, error } = useLectura(`${clave}/${id}`);
  if (error) return <Vacio titulo="No encontramos ese registro">{error}</Vacio>;
  if (!datos) return <Carga alto={480} />;
  if (modulo.editable && !modulo.editable(datos.registro)) return <Vacio titulo="Ya no se puede editar">Este registro está cerrado: su ficha conserva todo lo que se hizo.</Vacio>;
  return <Hoja clave={clave} modulo={modulo} id={id} inicial={datos.registro} />;
}

function Hoja({ clave, modulo, id, inicial }) {
  const { raiz, pedir, avisar, refrescar } = usePanel();
  const navegar = useNavigate();
  const nombre = inicial[modulo.nombre];
  const guardar = async (valores) => {
    const { registro } = await pedir(id ? `${clave}/${id}` : clave, valores);
    avisar(id ? 'Cambios guardados' : 'Registro creado');
    refrescar();
    navegar(`${raiz}/${clave}/${registro.id}`);
  };
  return (
    <>
      <Encabezado miga={[[modulo.titulo, clave], ...(id ? [[nombre, `${clave}/${id}`], ['Editar']] : [['Nuevo registro']])]} titulo={id ? 'Editar' : modulo.alta} resalte={id ? nombre : undefined} subtitulo="Los campos con asterisco son obligatorios." icono={modulo.icono} />
      <Formulario campos={modulo.campos.filter((c) => !c.solo || c.solo === (id ? 'editar' : 'alta'))} inicial={inicial} guardar={guardar} cancelar={() => navegar(-1)} boton={id ? 'Guardar cambios' : 'Crear'} />
    </>
  );
}
