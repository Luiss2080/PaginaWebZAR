export default function EstadoVacio({ titulo, mensaje, nivel: Titulo = 'h2', children }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-24 text-center">
      <Titulo className="font-titulo text-4xl tracking-[-0.02em] sm:text-5xl">{titulo}</Titulo>
      {mensaje && <p className="mt-4 max-w-md text-lg">{mensaje}</p>}
      {children && <div className="mt-8">{children}</div>}
    </div>
  );
}
