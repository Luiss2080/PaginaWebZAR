import { Link, useNavigate, useParams } from 'react-router-dom';
import { useLectura, usePanel } from '../contexto';
import Icono from '../piezas/Icono';
import { Carga, Encabezado, Historial, Insignia, Persona, Vacio, Valor } from '../piezas/Basicas';

export default function Ficha({ clave }) {
  const { id } = useParams();
  const { raiz, modulos, fichas, pedir, avisar, confirmar, refrescar } = usePanel();
  const navegar = useNavigate();
  const modulo = modulos[clave];
  const { datos, error, recargar } = useLectura(`${clave}/${id}`);

  if (error) return <Vacio titulo="No encontramos ese registro">{error}. <Link className="underline" to={`${raiz}/${clave}`}>Volver a {modulo.titulo.toLowerCase()}</Link></Vacio>;
  if (!datos) return <Carga alto={480} />;

  const { registro, relacionados, historial } = datos;
  const nombre = registro[modulo.nombre] ?? `#${registro.id}`;
  const Propia = fichas[clave];
  const editable = !modulo.editable || modulo.editable(registro);

  /** Ejecuta una acción y deja la ficha al día. Lanza el error: lo muestra quien tiene el formulario. */
  const enviar = async (cual, cuerpo, aviso = 'Cambios guardados') => {
    await pedir(`${clave}/${id}/${cual}`, cuerpo);
    avisar(aviso);
    recargar();
    refrescar();
  };
  /** Igual, pero muestra el error por su cuenta. Devuelve los errores por campo, si los hay. */
  const accion = async (cual, cuerpo, aviso) => {
    try {
      await enviar(cual, cuerpo, aviso);
      return null;
    } catch (fallo) {
      avisar(fallo.message, 'mal');
      return fallo.campos ?? {};
    }
  };
  const eliminar = async () => {
    if (!(await confirmar({ titulo: `${modulo.ocultar ? 'Ocultar' : 'Eliminar'} ${modulo.singular}`, texto: modulo.ocultar ? `«${nombre}» dejará de verse en la tienda.` : `«${nombre}» se eliminará y no se puede deshacer.`, boton: modulo.ocultar ? 'Ocultar' : 'Eliminar', peligro: true }))) return;
    try {
      await pedir(`${clave}/${id}/eliminar`, {});
      avisar(modulo.ocultar ? 'Ocultada de la tienda' : 'Registro eliminado');
      refrescar();
      navegar(`${raiz}/${clave}`);
    } catch (fallo) { avisar(fallo.message, 'mal'); }
  };

  return (
    <>
      <Encabezado miga={[[modulo.titulo, clave], [nombre]]} titulo={nombre} subtitulo={(modulo.textosDebajo?.[registro[modulo.debajo]] ?? registro[modulo.debajo]) || undefined} icono={modulo.icono}>
        <button type="button" className="p-boton" onClick={() => window.print()}><Icono nombre="imprimir" />Imprimir</button>
        {modulo.borrar && editable && !(modulo.ocultar && !registro.visible) && <button type="button" className="p-boton" onClick={eliminar}><Icono nombre="borrar" />{modulo.ocultar ? 'Ocultar' : 'Eliminar'}</button>}
        {modulo.campos && !modulo.sinEdicion && editable && <Link to={`${raiz}/${clave}/${id}/editar`} className="p-boton fuerte"><Icono nombre="editar" />Editar</Link>}
      </Encabezado>
      <div className="p-dos">
        <div className="grid gap-4">
          {Propia && <fieldset disabled={modulo.soloLectura} className="contents"><Propia registro={registro} relacionados={relacionados} historial={historial} accion={accion} enviar={enviar} /></fieldset>}
          <section className="p-carta"><h2 className="mb-4">Historial</h2><Historial filas={historial} /></section>
        </div>
        <aside className="p-carta lg:order-none">
          <div className="mb-5 grid justify-items-center gap-3 text-center">
            {registro.imagen ? <img src={registro.imagen} alt={nombre} className="aspect-[3/4] w-full max-w-[240px] object-cover" /> : modulo.persona ? <Persona nombre={nombre} /> : <span className="p-cuadro !h-16 !w-16"><Icono nombre={modulo.icono} tamano={30} /></span>}
            <Insignia estado={registro.estado} />
          </div>
          <dl className="p-datos">
            {(modulo.datos ?? modulo.columnas).filter((c) => c.clave !== 'estado').map((c) => (
              <div key={c.clave}><dt>{c.titulo}</dt><dd><Valor tipo={c.tipo} valor={c.textos ? c.textos[registro[c.clave]] ?? registro[c.clave] : registro[c.clave]} fila={registro} /></dd></div>
            ))}
          </dl>
        </aside>
      </div>
    </>
  );
}
