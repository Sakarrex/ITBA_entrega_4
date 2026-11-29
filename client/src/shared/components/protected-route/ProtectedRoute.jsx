import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '../../../context/use-auth.js';

export default function ProtectedRoute({ rol }) {
  const { usuario, cargando } = useAuth();
  const location = useLocation();

  if (cargando) {
    return <p className="estado-carga">Cargando sesión…</p>;
  }

  if (!usuario) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (rol && usuario.rol !== rol) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
