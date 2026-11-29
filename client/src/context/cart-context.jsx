import { useEffect, useState } from 'react';

import { CartContext } from './contexts.js';

// Clave nueva: el carrito anterior se guardaba sin id ni imagen.
const CLAVE_LOCAL_STORAGE = 'muebleria_carrito_v2';

function cargarCarritoInicial() {
  try {
    const carrito = JSON.parse(localStorage.getItem(CLAVE_LOCAL_STORAGE));

    return Array.isArray(carrito) ? carrito : [];
  } catch (error) {
    console.error('Error al cargar el carrito:', error);
    return [];
  }
}

export default function CartProvider({ children }) {
  const [carrito, setCarrito] = useState(cargarCarritoInicial);

  useEffect(() => {
    localStorage.setItem(CLAVE_LOCAL_STORAGE, JSON.stringify(carrito));
  }, [carrito]);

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

  const cantidadTotal = carrito.reduce(
    (acumulado, item) => acumulado + item.cantidad,
    0
  );

  const total = carrito.reduce(
    (acumulado, item) => acumulado + item.precio * item.cantidad,
    0
  );

  return (
    <CartContext.Provider
      value={{
        carrito,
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
