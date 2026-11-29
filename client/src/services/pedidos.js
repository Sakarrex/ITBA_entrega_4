import api from './api';

export const crearPedido = async (items) => {
  const response = await api.post('/pedidos', { items });
  return response.data;
};

export const obtenerMisPedidos = async () => {
  const response = await api.get('/pedidos/mis-pedidos');
  return response.data;
};
