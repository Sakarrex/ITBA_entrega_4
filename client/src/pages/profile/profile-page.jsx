import { useNavigate } from 'react-router-dom';

import { useAuth } from '../../context/use-auth.js';
import '../auth/auth.css';

export default function ProfilePage() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  function cerrarSesion() {
    logout();
    navigate('/', { replace: true });
  }

  return (
    <section className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Mi perfil</h1>

        <dl className="auth-profile-list">
          <div className="auth-profile-row">
            <dt>Nombre</dt>
            <dd>{usuario.nombre}</dd>
          </div>
          <div className="auth-profile-row">
            <dt>Email</dt>
            <dd>{usuario.email}</dd>
          </div>
          <div className="auth-profile-row">
            <dt>Rol</dt>
            <dd>{usuario.rol === 'admin' ? 'Administrador' : 'Cliente'}</dd>
          </div>
        </dl>

        <button
          type="button"
          className="auth-button"
          onClick={cerrarSesion}
        >
          CERRAR SESIÓN
        </button>
      </div>
    </section>
  );
}
