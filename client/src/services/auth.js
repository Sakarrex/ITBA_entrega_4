import api from './api';

export const registrar = async (datos) => {
  const response = await api.post('/auth/registro', datos);
  return response.data;
};

export const login = async (credenciales) => {
  const response = await api.post('/auth/login', credenciales);
  return response.data;
};

export const obtenerPerfil = async () => {
  const response = await api.get('/auth/perfil');
  return response.data;
};
