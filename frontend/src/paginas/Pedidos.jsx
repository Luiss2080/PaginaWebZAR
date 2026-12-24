import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCuenta } from '../contextos/contextos';
import { apiActiva, obtenerPedidos } from '../servicios/api';
import { leerPedidosLocales } from '../servicios/pedidosLocales';
import { formatearFecha, formatearPrecio } from '../utils/formato';
import { useSeo } from '../utils/seo';
import EstadoVacio from '../componentes/ui/EstadoVacio';
import Breadcrumbs from '../componentes/ui/Breadcrumbs';

const estados = {
  pending: 'Pendiente',
  processing: 'En proceso',
  shipped: 'Enviado',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
};

export default function Pedidos() {
  const { usuario } = useCuenta();
  const [pedidos, setPedidos] = useState(() => (apiActiva ? null : leerPedidosLocales()));

  useSeo('Mis pedidos — ZAR', 'Consulta el historial y el estado de tus pedidos.');

  useEffect(() => {
    if (!apiActiva || !usuario) return undefined;
    let activo = true;
    obtenerPedidos()
      .then((datos) => {
        if (activo) setPedidos(datos);
      })
      .catch(() => {
        if (activo) setPedidos([]);
      });
    return () => {
      activo = false;
    };
  }, [usuario]);

  if (!usuario) {
    return (
      <div className="contenedor">
        <EstadoVacio nivel="h1"
          titulo="Inicia sesión"
          mensaje="Inicia sesión para consultar tus pedidos."
        >
          <Link to="/login" className="boton-primario">
            Iniciar sesión
          </Link>
        </EstadoVacio>
      </div>
    );
  }

  const cargando = apiActiva && pedidos === null;
  const lista = pedidos ?? [];

  return (
    <div className="contenedor">
      <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Mis pedidos' }]} />
      <h1 className="font-titulo text-5xl tracking-[-0.03em] sm:text-6xl">Mis pedidos</h1>

      <div className="pb-20 pt-10">
        {cargando && <p className="text-sm text-gris-medio">Cargando pedidos…</p>}

        {!cargando && lista.length === 0 && (
          <EstadoVacio
            titulo="Todavía no tienes pedidos"
            mensaje="Cuando confirmes una compra aparecerá aquí."
          >
            <Link to="/catalogo" className="boton-primario">
              Ir al catálogo
            </Link>
          </EstadoVacio>
        )}

        {!cargando && lista.length > 0 && (
          <ul className="space-y-8">
            {lista.map((pedido) => (
              <li key={pedido.numero} className="bg-gris">
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-8 sm:pt-7">
                  <div>
                    <p className="etiqueta">{pedido.numero}</p>
                    <p className="mt-1 text-[15px] text-gris-medio">{formatearFecha(pedido.fecha)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-base">{estados[pedido.estado] ?? pedido.estado}</p>
                    <p className="mt-1">{formatearPrecio(pedido.total)}</p>
                  </div>
                </div>

                <ul className="pb-3 sm:px-3">
                  {pedido.items.map((item, indice) => (
                    <li key={`${pedido.numero}-${indice}`} className="flex items-center gap-4 px-5 py-4">
                      <img
                        src={item.imagen}
                        alt={item.nombre}
                        loading="lazy"
                        className="h-24 w-[72px] object-cover"
                      />
                      <div className="flex-1">
                        <p>{item.nombre}</p>
                        <p className="text-[15px] text-gris-medio">
                          x{item.cantidad} · {formatearPrecio(item.precio)}
                        </p>
                      </div>
                      <span className="text-base">{formatearPrecio(item.total)}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
