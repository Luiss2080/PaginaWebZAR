import Panel from './Panel';
import { configuracion as base } from './configuracion';
import Mostrador from './mostrador/Mostrador';
import Agenda from './vistas/Agenda';
import Ajustes from './vistas/Ajustes';
import Avisos from './vistas/Avisos';
import Balance from './vistas/Balance';
import Informe from './vistas/Informe';
import Informes from './vistas/Informes';
import Inicio from './vistas/Inicio';
import Perfil from './vistas/Perfil';
import Permisos from './vistas/Permisos';
import Tablero from './vistas/Tablero';

const rutas = [
  ['', Inicio], ['avisos', Avisos], ['agenda', Agenda], ['informes', Informes], ['informes/:clave', Informe], ['mostrador', Mostrador], ['tablero', Tablero],
  ['balance', Balance], ['permisos', Permisos], ['ajustes', Ajustes], ['perfil', Perfil],
];
const configuracion = { ...base, rutas };

export default function Entrada() {
  return <Panel configuracion={configuracion} />;
}
