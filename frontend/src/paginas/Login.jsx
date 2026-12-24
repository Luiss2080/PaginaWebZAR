import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCuenta } from '../contextos/contextos';
import { useSeo } from '../utils/seo';

const emailValido = (valor) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim());

export default function Login() {
  const { iniciarSesion } = useCuenta();
  const navegar = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errores, setErrores] = useState({});

  useSeo('Iniciar sesión — ZAR', 'Accede a tu cuenta ZAR para gestionar favoritos y pedidos.');

  const enviar = async (evento) => {
    evento.preventDefault();
    const nuevos = {};
    if (!email.trim()) nuevos.email = 'Introduce tu correo electrónico.';
    else if (!emailValido(email)) nuevos.email = 'El correo no es válido.';
    if (!password) nuevos.password = 'Introduce tu contraseña.';
    else if (password.length < 6) nuevos.password = 'La contraseña debe tener al menos 6 caracteres.';

    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) return;

    const resultado = await iniciarSesion({ email, password });
    if (!resultado.ok) {
      setErrores({ general: resultado.error || 'No se pudo iniciar sesión.' });
      return;
    }
    navegar('/');
  };

  return (
    <div className="contenedor flex justify-center py-20">
      <div className="w-full max-w-md">
        <h1 className="font-titulo text-5xl tracking-[-0.03em] sm:text-6xl">Iniciar sesión</h1>
        <p className="mt-4 text-lg">
          Accede para gestionar tus favoritos y pedidos.
        </p>

        <form onSubmit={enviar} noValidate className="mt-8 space-y-5">
          <div>
            <label htmlFor="email" className="etiqueta">
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(evento) => setEmail(evento.target.value)}
              className="campo mt-2"
              aria-invalid={Boolean(errores.email)}
            />
            {errores.email && <p className="mt-1 text-[15px]">{errores.email}</p>}
          </div>

          <div>
            <label htmlFor="password" className="etiqueta">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(evento) => setPassword(evento.target.value)}
              className="campo mt-2"
              aria-invalid={Boolean(errores.password)}
            />
            {errores.password && <p className="mt-1 text-[15px]">{errores.password}</p>}
          </div>

          {errores.general && (
            <p role="alert" className="text-[15px]">
              {errores.general}
            </p>
          )}

          <button type="submit" className="boton-primario w-full">
            Entrar
          </button>
        </form>

        <p className="mt-6 text-gris-medio">
          ¿No tienes cuenta?{' '}
          <Link to="/registro" className="text-tinta underline underline-offset-4">
            Crear una
          </Link>
        </p>
      </div>
    </div>
  );
}
