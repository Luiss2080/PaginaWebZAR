import { useLectura, usePanel } from '../contexto';
import { fechaHora } from '../formato';
import { Carga, Encabezado, Historial, Vacio } from '../piezas/Basicas';
import Formulario from '../piezas/Formulario';

const CAMPOS = [
  { clave: 'nombres', titulo: 'Nombres', obligatorio: true }, { clave: 'apellidos', titulo: 'Apellidos' }, { clave: 'telefono', titulo: 'Teléfono', maximo: 20 },
  { clave: 'clave_actual', titulo: 'Contraseña actual', tipo: 'clave', ayuda: 'Solo si vas a cambiarla.' }, { clave: 'clave_nueva', titulo: 'Contraseña nueva', tipo: 'clave', ayuda: 'Mínimo 8 caracteres.' },
];

export default function Perfil() {
  const { pedir, avisar, yo, setYo, camposPerfil = CAMPOS } = usePanel();
  const { datos, error, recargar } = useLectura('perfil');
  const guardar = async (valores) => {
    await pedir('perfil', valores);
    avisar('Perfil actualizado');
    setYo(await pedir('sesion'));
    recargar();
  };
  if (error) return <Vacio titulo="No disponible">{error}</Vacio>;
  if (!datos) return <Carga />;
  return (
    <>
      <Encabezado miga={[['Mi perfil']]} titulo={yo.nombre} subtitulo={`${datos.correo}${datos.ultimo_ingreso ? `. Último ingreso: ${fechaHora(datos.ultimo_ingreso)}` : ''}`} icono="equipo" />
      <div className="p-dos">
        <Formulario key={datos.ultimo_ingreso} campos={camposPerfil} inicial={datos} guardar={guardar} boton="Guardar perfil" />
        <section className="p-carta"><h2 className="mb-4">Tu actividad</h2><Historial filas={datos.actividad.map((a) => ({ ...a, persona: 'ti' }))} /></section>
      </div>
    </>
  );
}
