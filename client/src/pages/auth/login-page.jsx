import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { useAuth } from '../../context/use-auth.js';
import { loginSchema } from './auth-schemas.js';
import './auth.css';

function obtenerDestino(from) {
  if (typeof from === 'string') {
    return from;
  }

  if (from?.pathname) {
    return `${from.pathname}${from.search || ''}${from.hash || ''}`;
  }

  return '/';
}

function obtenerMensajeError(error) {
  return (
    error.response?.data?.message ||
    'No pudimos conectar con el servidor. Intentá de nuevo.'
  );
}

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function iniciarSesion(datos) {
    try {
      await login(datos.email, datos.password);
      navigate(obtenerDestino(location.state?.from), { replace: true });
    } catch (error) {
      setError('root.serverError', { message: obtenerMensajeError(error) });
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Ingresar</h1>

        {location.state?.mensaje && (
          <p className="auth-success" role="status">
            {location.state.mensaje}
          </p>
        )}

        {errors.root?.serverError && (
          <p className="auth-alert" role="alert">
            {errors.root.serverError.message}
          </p>
        )}

        <form
          className="auth-form"
          onSubmit={handleSubmit(iniciarSesion)}
          noValidate
        >
          <div className="auth-form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              {...register('email')}
            />
            {errors.email && (
              <p className="auth-error" role="alert">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="auth-form-group">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              {...register('password')}
            />
            {errors.password && (
              <p className="auth-error" role="alert">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="auth-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'INGRESANDO…' : 'INGRESAR'}
          </button>
        </form>

        <p className="auth-link">
          ¿No tenés cuenta? <Link to="/registro">Registrate</Link>
        </p>
      </div>
    </section>
  );
}
