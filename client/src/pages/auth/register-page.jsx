import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { registrar } from '../../services/auth.js';
import { registroSchema } from './auth-schemas.js';
import './auth.css';

function obtenerMensajeError(error) {
  return (
    error.response?.data?.message ||
    'No pudimos conectar con el servidor. Intentá de nuevo.'
  );
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(registroSchema),
    defaultValues: {
      nombre: '',
      email: '',
      password: '',
      confirmacionPassword: '',
    },
  });

  async function registrarUsuario(datos) {
    try {
      await registrar({
        nombre: datos.nombre,
        email: datos.email,
        password: datos.password,
      });

      navigate('/login', {
        replace: true,
        state: { mensaje: 'Cuenta creada correctamente. Ya podés ingresar.' },
      });
    } catch (error) {
      setError('root.serverError', { message: obtenerMensajeError(error) });
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Registrarse</h1>

        {errors.root?.serverError && (
          <p className="auth-alert" role="alert">
            {errors.root.serverError.message}
          </p>
        )}

        <form
          className="auth-form"
          onSubmit={handleSubmit(registrarUsuario)}
          noValidate
        >
          <div className="auth-form-group">
            <label htmlFor="nombre">Nombre</label>
            <input
              id="nombre"
              type="text"
              autoComplete="name"
              aria-invalid={Boolean(errors.nombre)}
              {...register('nombre')}
            />
            {errors.nombre && (
              <p className="auth-error" role="alert">
                {errors.nombre.message}
              </p>
            )}
          </div>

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
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              {...register('password')}
            />
            {errors.password && (
              <p className="auth-error" role="alert">
                {errors.password.message}
              </p>
            )}
          </div>

          <div className="auth-form-group">
            <label htmlFor="confirmacionPassword">Confirmar contraseña</label>
            <input
              id="confirmacionPassword"
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.confirmacionPassword)}
              {...register('confirmacionPassword')}
            />
            {errors.confirmacionPassword && (
              <p className="auth-error" role="alert">
                {errors.confirmacionPassword.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="auth-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'REGISTRANDO…' : 'CREAR CUENTA'}
          </button>
        </form>

        <p className="auth-link">
          ¿Ya tenés cuenta? <Link to="/login">Ingresá</Link>
        </p>
      </div>
    </section>
  );
}
