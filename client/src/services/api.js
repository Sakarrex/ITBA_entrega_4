// src/services/api.js
import axios from 'axios';

export const CLAVE_TOKEN = 'muebleria_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Agrega el token a cada pedido cuando hay una sesión guardada
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(CLAVE_TOKEN);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Interceptor para manejo de errores centralizado
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('Error en la API:', error.response?.data || error.message);

    // Sesión vencida. Login y perfil quedan afuera: el login responde 401
    // si la clave está mal, y el perfil lo maneja AuthProvider sin redirigir.
    if (
      error.response?.status === 401 &&
      localStorage.getItem(CLAVE_TOKEN) &&
      !['/auth/login', '/auth/perfil'].includes(error.config?.url)
    ) {
      localStorage.removeItem(CLAVE_TOKEN);
      window.location.assign('/login');
    }

    return Promise.reject(error);
  }
);

export default api;
