import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCarrito, useCuenta } from '../contextos/contextos';
import { apiActiva, obtenerPedidos } from '../servicios/api';
import { leerPedidosLocales } from '../servicios/pedidosLocales';
import { useProductos } from '../servicios/hooks';
import { useSeo } from '../utils/seo';
import TarjetaPedido from '../componentes/pedido/TarjetaPedido';
import EstadoVacio from '../componentes/ui/EstadoVacio';
import Breadcrumbs from '../componentes/ui/Breadcrumbs';

export default function Pedidos() {
  const { usuario } = useCuenta();
  const { agregar } = useCarrito();
  const { productos } = useProductos({});
  const [pedidos, setPedidos] = useState(() => (apiActiva ? null : leerPedidosLocales()));
  const [vuelta, setVuelta] = useState(0);
  const [aviso, setAviso] = useState('');

  useSeo('Mis pedidos — ZAR', 'Consulta el historial y el estado de tus pedidos.');

  useEffect(() => {
    if (!apiActiva || !usuario) return undefined;
    let activo = true;
    obtenerPedidos().then((datos) => activo && setPedidos(datos)).catch(() => activo && setPedidos([]));
    return () => { activo = false; };
  }, [usuario, vuelta]);

  if (!usuario) {
    return (
      <div className="contenedor">
        <EstadoVacio nivel="h1" titulo="Inicia sesión" mensaje="Inicia sesión para consultar tus pedidos.">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link to="/login" className="boton-primario">Iniciar sesión</Link>
            <Link to="/seguimiento" className="boton-secundario">Seguir un pedido</Link>
          </div>
        </EstadoVacio>
      </div>
    );
  }

  /** Vuelve a poner en el carrito lo que todavía se vende. */
  const repetir = async (pedido) => {
    let puestas = 0;
    for (const item of pedido.items) {
      const producto = productos.find((p) => p.id === item.productoId || p.nombre === item.nombre);
      if (producto) {
        await agregar(producto, { talla: item.talla ?? producto.tallas[0], color: item.color ?? producto.colores[0]?.nombre ?? 'Única', cantidad: item.cantidad });
        puestas += 1;
      }
    }
    setAviso(puestas === pedido.items.length ? '' : 'Algunas prendas de ese pedido ya no se venden.');
  };

  const cargando = apiActiva && pedidos === null;
  const lista = pedidos ?? [];

  return (
    <div className="contenedor">
      <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Mi cuenta', to: '/cuenta' }, { label: 'Mis pedidos' }]} />
      <h1 className="font-titulo text-5xl tracking-[-0.03em] sm:text-6xl">Mis pedidos</h1>
      <p role="status" className="mt-3 min-h-6">{aviso}</p>

      <div className="pb-20 pt-5">
        {cargando && <p className="text-gris-medio">Cargando pedidos…</p>}
        {!cargando && lista.length === 0 && (
          <EstadoVacio titulo="Todavía no tienes pedidos" mensaje="Cuando confirmes una compra aparecerá aquí.">
            <Link to="/catalogo" className="boton-primario">Ir al catálogo</Link>
          </EstadoVacio>
        )}
        {!cargando && lista.length > 0 && (
          <ul className="space-y-6">
            {lista.map((pedido) => <TarjetaPedido key={pedido.numero} pedido={pedido} repetir={repetir} actualizar={() => setVuelta((n) => n + 1)} />)}
          </ul>
        )}
      </div>
    </div>
  );
}
