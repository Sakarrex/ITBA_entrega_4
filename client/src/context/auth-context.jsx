import { useEffect, useState } from 'react';

import { AuthContext } from './contexts.js';
import { CLAVE_TOKEN } from '../services/api.js';
import * as authService from '../services/auth.js';

export default function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(CLAVE_TOKEN));
  const [usuario, setUsuario] = useState(null);
  // Si hay un token guardado, primero hay que comprobar que siga sirviendo.
  const [cargando, setCargando] = useState(() => Boolean(token));

  function logout() {
    localStorage.removeItem(CLAVE_TOKEN);
    setToken(null);
    setUsuario(null);
  }

  async function login(email, password) {
    const respuesta = await authService.login({ email, password });
    const { token: nuevoToken, usuario: datosUsuario } = respuesta.data;

    localStorage.setItem(CLAVE_TOKEN, nuevoToken);
    setToken(nuevoToken);
    setUsuario(datosUsuario);

    return datosUsuario;
  }

  // Solo al montar la app: recupera la sesión después de recargar la página.
  useEffect(() => {
    async function restaurarSesion() {
      if (!localStorage.getItem(CLAVE_TOKEN)) {
        return;
      }

      try {
        const respuesta = await authService.obtenerPerfil();
        setUsuario(respuesta.data);
      } catch (error) {
        // 401: token vencido o inválido. 404: el usuario ya no existe.
        if ([401, 404].includes(error.response?.status)) {
          logout();
        }
      } finally {
        setCargando(false);
      }
    }

    restaurarSesion();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        usuario,
        token,
        cargando,
        estaAutenticado: Boolean(usuario),
        esAdmin: usuario?.rol === 'admin',
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
