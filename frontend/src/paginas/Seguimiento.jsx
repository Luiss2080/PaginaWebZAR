import { useState } from 'react';
import { Link } from 'react-router-dom';
import { tituloPagina } from '../datos/tienda';
import { apiActiva, seguirPedido } from '../servicios/api';
import { leerPedidosLocales } from '../servicios/pedidosLocales';
import { useCuenta } from '../contextos/contextos';
import { formatearFecha } from '../utils/formato';
import { useSeo } from '../utils/seo';
import { abrirWhatsapp } from '../utils/whatsapp';
import Aparecer from '../componentes/ui/Aparecer';
import Recorrido from '../componentes/pedido/Recorrido';

export default function Seguimiento() {
  useSeo(tituloPagina('Seguir un pedido'), 'Consulta en qué paso va tu pedido con su número y tu correo.');
  const { usuario } = useCuenta();
  const [datos, setDatos] = useState({ numero: '', email: usuario?.email ?? '' });
  const [pedido, setPedido] = useState(null);
  const [error, setError] = useState('');
  const [buscando, setBuscando] = useState(false);

  const buscar = async (evento) => {
    evento.preventDefault();
    setError('');
    setBuscando(true);
    try {
      const encontrado = apiActiva ? await seguirPedido(datos) : leerPedidosLocales().find((p) => p.numero === datos.numero.trim().toUpperCase());
      if (!encontrado) throw new Error('No hay ningún pedido con ese número en este navegador');
      setPedido(encontrado);
    } catch (fallo) { setPedido(null); setError(fallo.message); }
    setBuscando(false);
  };
  const poner = (clave) => (evento) => setDatos((previos) => ({ ...previos, [clave]: evento.target.value }));

  return (
    <div className="grid lg:min-h-[calc(100vh-7rem)] lg:grid-cols-2">
      <div className="flex flex-col justify-center bg-tinta px-5 py-16 text-blanco sm:px-12 lg:px-16">
        <h1 className="font-titulo text-[clamp(2.8rem,6vw,6rem)] leading-[1] tracking-[-0.035em]">¿Dónde está tu pedido?</h1>
        <p className="mt-6 max-w-md text-lg">Escribe el número que recibiste al comprar y el correo de tu cuenta.</p>
        <form onSubmit={buscar} className="mt-9 grid max-w-md gap-4">
          <label>Número de pedido<input required value={datos.numero} onChange={poner('numero')} placeholder="ZR-20261224-A1B2C" className="campo mt-2 text-tinta" /></label>
          {apiActiva && <label>Correo<input required type="email" autoComplete="email" value={datos.email} onChange={poner('email')} className="campo mt-2 text-tinta" /></label>}
          <button type="submit" disabled={buscando} className="inline-flex min-h-12 items-center justify-center bg-blanco px-7 font-medium text-tinta transition-colors hover:bg-arena disabled:opacity-60">{buscando ? 'Buscando…' : 'Buscar pedido'}</button>
          <p role="alert" className="min-h-6">{error}</p>
        </form>
      </div>
      <div className="flex flex-col justify-center bg-gris px-5 py-16 sm:px-12 lg:px-16" aria-live="polite">
        {pedido ? (
          <Aparecer key={pedido.numero}>
            <h2 className="font-titulo text-4xl">{pedido.numero}</h2>
            <p className="mt-2 text-lg text-gris-medio">{formatearFecha(pedido.fecha)}{pedido.prendas ? `, ${pedido.prendas} ${pedido.prendas === 1 ? 'prenda' : 'prendas'}` : ''}</p>
            <div className="mt-10">{pedido.estado === 'cancelled' ? <p className="text-lg">Pedido anulado. {pedido.motivo}</p> : <Recorrido estado={pedido.estado} />}</div>
            {pedido.seguimiento && <p className="mt-8 bg-blanco px-6 py-5 text-lg">Código del transportista: <strong className="font-medium">{pedido.seguimiento}</strong></p>}
            <button type="button" onClick={() => abrirWhatsapp(`Hola, consulto por mi pedido ${pedido.numero}.`)} className="boton-secundario mt-8">Preguntar por WhatsApp</button>
          </Aparecer>
        ) : (
          <div>
            <h2 className="font-titulo text-4xl">Los cuatro pasos</h2>
            <dl className="mt-8 grid gap-6 sm:grid-cols-2">
              {[['Pendiente', 'Recibimos tu compra.'], ['En preparación', 'Reunimos y revisamos las prendas.'], ['Enviado', 'El paquete va en camino.'], ['Entregado', 'Desde aquí corre el plazo para devolver.']].map(([paso, texto], i) => <Aparecer key={paso} orden={i} className="bg-blanco p-6"><dt className="font-titulo text-2xl">{paso}</dt><dd className="mt-2">{texto}</dd></Aparecer>)}
            </dl>
            <Link to="/pagina/devoluciones" className="enlace mt-8">Cómo devolver</Link>
          </div>
        )}
      </div>
    </div>
  );
}
