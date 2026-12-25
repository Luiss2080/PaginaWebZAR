import Panel from './Panel';
import { configuracion as base } from './configuracion';
import Ajustes from './vistas/Ajustes';
import Informe from './vistas/Informe';
import Informes from './vistas/Informes';
import Inicio from './vistas/Inicio';
import Perfil from './vistas/Perfil';

const configuracion = { ...base, rutas: [['', Inicio], ['informes', Informes], ['informes/:clave', Informe], ['ajustes', Ajustes], ['perfil', Perfil]] };

export default function Entrada() {
  return <Panel configuracion={configuracion} />;
}
