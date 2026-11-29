import { useEffect, useState } from 'react';

import { CartContext } from './contexts.js';
import { useAuth } from './use-auth.js';

const CLAVE_LOCAL_STORAGE = 'muebleria_carrito_v2';

function cargarCarrito(clave) {
  try {
    const carrito = JSON.parse(localStorage.getItem(clave));

    return Array.isArray(carrito) ? carrito : [];
  } catch (error) {
    console.error('Error al cargar el carrito:', error);
    return [];
  }
}

export default function CartProvider({ children }) {
  const { usuario, cargando } = useAuth();
  const claveCarrito = usuario?._id
    ? `${CLAVE_LOCAL_STORAGE}_${usuario._id}`
    : CLAVE_LOCAL_STORAGE;
  const [carrito, setCarrito] = useState([]);
  const [claveCargada, setClaveCargada] = useState(null);
  const carritoVisible =
    !cargando && claveCargada === claveCarrito ? carrito : [];

  useEffect(() => {
    if (cargando) {
      return;
    }

    setCarrito(cargarCarrito(claveCarrito));
    setClaveCargada(claveCarrito);
  }, [cargando, claveCarrito]);

  useEffect(() => {
    if (cargando || claveCargada !== claveCarrito) {
      return;
    }

    localStorage.setItem(claveCarrito, JSON.stringify(carrito));
  }, [carrito, cargando, claveCargada, claveCarrito]);

  function agregarAlCarrito(producto) {
    if (producto.stock < 1) {
      return;
    }

    setCarrito((carritoActual) => {
      const existe = carritoActual.find((item) => item._id === producto._id);

      if (existe) {
        return carritoActual.map((item) =>
          item._id === producto._id
            ? {
                ...item,
                stock: producto.stock,
                cantidad: Math.min(item.cantidad + 1, producto.stock),
              }
            : item
        );
      }

      const { _id, nombre, precio, imagenUrl, stock } = producto;

      return [
        ...carritoActual,
        { _id, nombre, precio, imagenUrl, stock, cantidad: 1 },
      ];
    });
  }

  function quitarDelCarrito(idProducto) {
    setCarrito((carritoActual) =>
      carritoActual.filter((item) => item._id !== idProducto)
    );
  }

  function cambiarCantidad(idProducto, nuevaCantidad) {
    const cantidad = Number(nuevaCantidad);

    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      quitarDelCarrito(idProducto);
      return;
    }

    setCarrito((carritoActual) =>
      carritoActual.map((item) =>
        item._id === idProducto
          ? { ...item, cantidad: Math.min(cantidad, item.stock) }
          : item
      )
    );
  }

  function vaciarCarrito() {
    setCarrito([]);
  }

  const cantidadTotal = carritoVisible.reduce(
    (acumulado, item) => acumulado + item.cantidad,
    0
  );

  const total = carritoVisible.reduce(
    (acumulado, item) => acumulado + item.precio * item.cantidad,
    0
  );

  return (
    <CartContext.Provider
      value={{
        carrito: carritoVisible,
        cantidadTotal,
        total,
        agregarAlCarrito,
        cambiarCantidad,
        quitarDelCarrito,
        vaciarCarrito,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
