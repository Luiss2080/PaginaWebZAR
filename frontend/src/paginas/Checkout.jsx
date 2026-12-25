import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useCarrito, useCuenta } from '../contextos/contextos';
import { apiActiva, crearPedido, obtenerTotales } from '../servicios/api';
import { guardarPedidoLocal } from '../servicios/pedidosLocales';
import { useTienda } from '../servicios/useTienda';
import { calcularEnvio, formatearPrecio } from '../utils/formato';
import { useSeo } from '../utils/seo';
import EstadoVacio from '../componentes/ui/EstadoVacio';
import Breadcrumbs from '../componentes/ui/Breadcrumbs';
import ResumenCompra from '../componentes/compra/ResumenCompra';

const INICIALES = { nombre: '', direccion: '', ciudad: '', codigoPostal: '', pais: 'España', telefono: '', metodoPago: 'tarjeta' };
const OBLIGATORIOS = { nombre: 'Introduce el nombre.', direccion: 'Introduce la dirección.', ciudad: 'Introduce la ciudad.', codigoPostal: 'Introduce el código postal.' };
const METODOS = [['tarjeta', 'Tarjeta', 'Visa o Mastercard'], ['paypal', 'PayPal', 'Con tu cuenta'], ['contra-reembolso', 'Contra reembolso', 'Pagas al recibir']];
const AUTOCOMPLETAR = { nombre: 'name', direccion: 'street-address', ciudad: 'address-level2', codigoPostal: 'postal-code', telefono: 'tel' };

export default function Checkout() {
  const { lineas, subtotal, vaciar } = useCarrito();
  const { usuario } = useCuenta();
  const { zonas } = useTienda();
  const [campos, setCampos] = useState(INICIALES);
  const [zonaElegida, setZona] = useState(null);
  const [cupon, setCupon] = useState('');
  const [calculo, setCalculo] = useState(null);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [confirmado, setConfirmado] = useState(null);

  useSeo('Tramitar pedido — ZAR', 'Confirma tu pedido y la dirección de envío.');

  const zona = zonas.find((z) => z.id === zonaElegida) ?? zonas[0];
  // Los importes los calcula el servidor; mientras responde se muestra la cuenta local.
  useEffect(() => {
    if (!apiActiva || subtotal === 0) return undefined;
    let activo = true;
    obtenerTotales({ zona: zona.id, cupon }).then((datos) => activo && setCalculo(datos)).catch(() => {});
    return () => { activo = false; };
  }, [subtotal, zona.id, cupon]);
  const envio = calcularEnvio(subtotal);
  const totales = calculo?.subtotal === Math.round(subtotal * 100) / 100 ? calculo : { subtotal, envio, descuento: 0, total: subtotal + envio };

  const poner = (clave, valor) => {
    setCampos((previos) => ({ ...previos, [clave]: valor }));
    setErrores((previos) => ({ ...previos, [clave]: undefined, general: undefined }));
  };

  const confirmar = async (evento) => {
    evento.preventDefault();
    const nuevos = Object.fromEntries(Object.entries(OBLIGATORIOS).filter(([clave]) => !campos[clave].trim()));
    setErrores(nuevos);
    const primero = Object.keys(nuevos)[0];
    if (primero) { document.getElementById(primero)?.focus(); return; }
    setEnviando(true);
    try {
      const pedido = apiActiva
        ? (await crearPedido({ ...campos, pais: zona.pais, zona: zona.id, cupon: totales.cupon ?? '' })).pedido
        : { numero: guardarPedidoLocal({ lineas, envio: totales.envio, total: totales.total }).numero, total: totales.total };
      setConfirmado({ ...pedido, prendas: lineas });
      await vaciar();
    } catch (error) {
      setErrores({ general: error.message || 'No se pudo completar el pedido.' });
    }
    setEnviando(false);
  };

  if (confirmado) return <Confirmado pedido={confirmado} plazo={zona.plazo} />;
  if (!usuario) return <Aviso titulo="Inicia sesión para continuar" mensaje="Necesitas una cuenta para confirmar el pedido. Tu carrito se conserva." ruta="/login" boton="Iniciar sesión" />;
  if (lineas.length === 0) return <Aviso titulo="Tu carrito está vacío" mensaje="Añade prendas antes de tramitar el pedido." ruta="/catalogo" boton="Ir al catálogo" />;

  const campo = (id, etiqueta) => <Campo id={id} etiqueta={etiqueta} valor={campos[id]} onChange={poner} error={errores[id]} />;
  return (
    <div className="contenedor">
      <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Catálogo', to: '/catalogo' }, { label: 'Tramitar pedido' }]} />
      <h1 className="font-titulo text-5xl tracking-[-0.03em] sm:text-6xl">Tramitar pedido</h1>
      <form onSubmit={confirmar} noValidate className="mt-10 grid gap-12 pb-20 lg:grid-cols-[1fr_420px] lg:gap-20">
        <div className="space-y-12">
          <section>
            <h2 className="font-titulo text-3xl">¿A dónde lo enviamos?</h2>
            <Opciones nombre="zona" valor={zona.id} poner={setZona} lista={zonas.map((z) => [z.id, z.nombre, `${z.plazo ?? z.pais}, ${z.gratisDesde !== null && subtotal >= z.gratisDesde ? 'gratis' : formatearPrecio(z.costo)}`])} />
            <div className="mt-6 space-y-5">
              {campo('nombre', 'Nombre y apellidos')}
              {campo('direccion', 'Dirección')}
              <div className="grid gap-5 sm:grid-cols-2">{campo('ciudad', 'Ciudad')}{campo('codigoPostal', 'Código postal')}</div>
              {campo('telefono', 'Teléfono (opcional)')}
            </div>
          </section>
          <section>
            <h2 className="font-titulo text-3xl">¿Cómo prefieres pagar?</h2>
            <Opciones nombre="metodoPago" valor={campos.metodoPago} poner={(valor) => poner('metodoPago', valor)} lista={METODOS} />
          </section>
        </div>
        <ResumenCompra lineas={lineas} totales={totales} enviando={enviando} aplicar={(codigo) => setCupon(codigo.trim().toUpperCase())} error={errores.general} />
      </form>
    </div>
  );
}

function Opciones({ nombre, valor, poner, lista }) {
  return (
    <div className="mt-5 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {lista.map(([id, titulo, detalle]) => (
        <label key={id} className={`flex min-h-20 cursor-pointer flex-col items-center justify-center px-4 py-3 text-center transition-colors duration-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 ${valor === id ? 'bg-tinta text-blanco' : 'bg-gris hover:bg-arena'}`}>
          <input type="radio" name={nombre} checked={valor === id} onChange={() => poner(id)} className="sr-only" />
          <span className="text-lg font-medium">{titulo}</span><span className="text-[15px] opacity-80">{detalle}</span>
        </label>
      ))}
    </div>
  );
}

function Confirmado({ pedido, plazo }) {
  return (
    <div className="grid min-h-[70vh] items-center bg-gris">
      <div className="contenedor py-16 text-center">
        <motion.svg viewBox="0 0 80 80" className="mx-auto h-24 w-24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <motion.circle cx="40" cy="40" r="36" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
          <motion.path d="M25 41l11 11 20-23" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, delay: 0.7 }} />
        </motion.svg>
        <h1 className="mt-8 font-titulo text-[clamp(2.8rem,7vw,6rem)] leading-none tracking-[-0.03em]">Pedido confirmado</h1>
        <p className="mx-auto mt-5 max-w-lg text-lg">Tu número es <strong className="font-medium">{pedido.numero}</strong>, por {formatearPrecio(pedido.total)}. Entrega estimada: {plazo}.</p>
        <ul className="mt-9 flex justify-center gap-3">{pedido.prendas.slice(0, 5).map((p, i) => <motion.li key={p.idLinea} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.1 }}><img src={p.imagen} alt={p.nombre} className="h-32 w-24 object-cover" /></motion.li>)}</ul>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row"><Link to="/pedidos" className="boton-primario">Ver mis pedidos</Link><Link to="/catalogo" className="boton-secundario">Seguir comprando</Link></div>
      </div>
    </div>
  );
}

const Aviso = ({ titulo, mensaje, ruta, boton }) => <div className="contenedor"><EstadoVacio nivel="h1" titulo={titulo} mensaje={mensaje}><Link to={ruta} className="boton-primario">{boton}</Link></EstadoVacio></div>;

function Campo({ id, etiqueta, valor, onChange, error }) {
  return (
    <div>
      <label htmlFor={id} className="etiqueta">{etiqueta}</label>
      <input id={id} value={valor} onChange={(evento) => onChange(id, evento.target.value)} className="campo mt-2" autoComplete={AUTOCOMPLETAR[id]} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
      {error && <p id={`${id}-error`} className="mt-1.5 text-[15px] text-vino">{error}</p>}
    </div>
  );
}
