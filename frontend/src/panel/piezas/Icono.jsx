/** Trazos propios: el panel no depende de ninguna librería de íconos. */
const TRAZOS = {
  inicio: 'M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z',
  bolsa: 'M5 8h14l1 12H4zM9 8V7a3 3 0 0 1 6 0v1',
  vuelta: 'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
  camion: 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  prenda: 'M9 4 4 7l2 4 2-1v10h8V10l2 1 2-4-5-3a3 3 0 0 1-6 0z',
  cajas: 'M4 8l8-4 8 4-8 4zM4 8v8l8 4 8-4V8M12 12v8',
  carpeta: 'M4 6h5l2 2h9v11H4z',
  etiqueta: 'M4 4h8l8 8-8 8-8-8zM8.5 8.5h.01',
  personas: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5c1.9.8 3 2.9 3 5.5',
  estrella: 'M12 4l2.5 5.2 5.5.8-4 4 1 5.6-5-2.7-5 2.7 1-5.6-4-4 5.5-.8z',
  sobre: 'M4 6h16v12H4zM4 7l8 6 8-6',
  boletin: 'M5 4h11v16H7a2 2 0 0 1-2-2zM16 9h3v9a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h3',
  cupon: 'M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM14 7v10',
  altavoz: 'M4 10v4h3l8 4V6l-8 4zM18 9a4 4 0 0 1 0 6M8 14l1 5',
  grafico: 'M4 20h16M7 16v-5M12 16V6M17 16v-8',
  equipo: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 20c.5-3.5 3.3-5 7-5s6.5 1.5 7 5',
  registro: 'M12 7v5l3 2M12 20a8 8 0 1 0-8-8M4 6v6h6',
  ajustes: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  buscar: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4 4',
  menu: 'M4 7h16M4 12h16M4 17h16',
  cerrar: 'M6 6l12 12M18 6L6 18',
  campana: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  abajo: 'M7 10l5 5 5-5',
  izquierda: 'M14 7l-5 5 5 5',
  derecha: 'M10 7l5 5-5 5',
  mas: 'M12 5v14M5 12h14',
  ver: 'M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  editar: 'M5 19l1-4L16 5l3 3L9 18z',
  borrar: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v5M14 11v5',
  actualizar: 'M19 12a7 7 0 1 1-2-5M19 4v4h-4',
  descargar: 'M12 4v11M8 11l4 4 4-4M5 20h14',
  imprimir: 'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z',
  salir: 'M14 5H5v14h9M10 12h10M17 9l3 3-3 3',
  bien: 'M5 13l4 4L19 7',
  alerta: 'M12 4l9 16H3zM12 10v4M12 17h.01',
  enlace: 'M8 5H5v14h14v-3M13 5h6v6M19 5l-9 9',
  tienda: 'M4 10v10h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6',
  menos: 'M5 12h14',
  recibo: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  balance: 'M4 20h16M6 16l4-5 4 3 5-8M15 6h4v4',
  tareas: 'M4 6l2 2 3-3M4 13l2 2 3-3M12 7h8M12 14h8M12 20h8M5 20h.01',
  tablero: 'M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z',
  calendario: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01',
  candado: 'M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3',
  caja: 'M4 12h16v8H4zM6 12l1-7h7l1 7M10 16h4M9 8h3',
  dinero: 'M4 7h16v11H4zM12 15a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM7 10h.01M17 15h.01',
};

export default function Icono({ nombre, tamano = 20 }) {
  return (
    <svg aria-hidden="true" width={tamano} height={tamano} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="flex-none">
      <path d={TRAZOS[nombre] ?? TRAZOS.carpeta} />
    </svg>
  );
}
