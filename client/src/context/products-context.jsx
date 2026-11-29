import { useCallback, useEffect, useState } from 'react';

import { ProductsContext } from './contexts.js';
import { obtenerProductos } from '../services/productos.js';

export default function ProductsProvider({ children }) {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const recargarProductos = useCallback(async () => {
    try {
      // La API responde { success, data, message }
      const respuesta = await obtenerProductos();
      setProductos(respuesta.data);
      setError(null);
    } catch (err) {
      console.error('Error al cargar los productos:', err);

      setError(
        'No se han cargado los datos. Recargá la página para intentar de nuevo.'
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    async function cargarProductos() {
      await recargarProductos();
    }

    cargarProductos();
  }, [recargarProductos]);

  return (
    <ProductsContext.Provider
      value={{ productos, cargando, error, recargarProductos }}
    >
      {children}
    </ProductsContext.Provider>
  );
}
