import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { obtenerMisPedidos } from '../../services/pedidos.js';
import './orders-page.css';

const formatearPrecio = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const formatearFecha = new Intl.DateTimeFormat('es-AR', {
  dateStyle: 'long',
  timeStyle: 'short',
});

const estadosPedido = {
  pendiente: 'Pendiente',
  confirmado: 'Confirmado',
  cancelado: 'Cancelado',
};

function obtenerMensajeError(error) {
  return (
    error.response?.data?.message ||
    'No pudimos cargar tus pedidos. Intentá de nuevo.'
  );
}

export default function OrdersPage() {
  const location = useLocation();
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function cargarPedidos() {
      try {
        const respuesta = await obtenerMisPedidos();
        setPedidos(respuesta.data);
        setError('');
      } catch (err) {
        setError(obtenerMensajeError(err));
      } finally {
        setCargando(false);
      }
    }

    cargarPedidos();
  }, []);

  return (
    <section className="orders-page">
      <div className="orders-container">
        <h1 className="orders-title">Mis pedidos</h1>

        {location.state?.pedidoCreado && (
          <p className="orders-success" role="status">
            ¡Pedido realizado con éxito!
          </p>
        )}

        {cargando && <p className="estado-carga">Cargando pedidos…</p>}
        {error && (
          <p className="orders-error" role="alert">
            {error}
          </p>
        )}

        {!cargando && !error && pedidos.length === 0 && (
          <div className="orders-empty">
            <h2>Todavía no hiciste pedidos</h2>
            <p>Explorá el catálogo y agregá tus productos favoritos.</p>
            <Link className="orders-link" to="/productos">
              Ver catálogo
            </Link>
          </div>
        )}

        {!cargando && !error && pedidos.length > 0 && (
          <div className="orders-list">
            {pedidos.map((pedido) => (
              <article className="order-card" key={pedido._id}>
                <header className="order-card-header">
                  <div>
                    <span className="order-date">
                      {formatearFecha.format(new Date(pedido.createdAt))}
                    </span>
                    <span className="order-id">Pedido #{pedido._id.slice(-8)}</span>
                  </div>
                  <span
                    className={`order-status order-status-${pedido.estado}`}
                  >
                    {estadosPedido[pedido.estado] || pedido.estado}
                  </span>
                </header>

                <ul className="order-items">
                  {pedido.items.map((item) => (
                    <li className="order-item" key={`${pedido._id}-${item.producto}`}>
                      <div>
                        <strong>{item.nombre}</strong>
                        <span>
                          {item.cantidad} × {formatearPrecio.format(item.precioUnitario)}
                        </span>
                      </div>
                      <strong>{formatearPrecio.format(item.subtotal)}</strong>
                    </li>
                  ))}
                </ul>

                <footer className="order-card-footer">
                  <span>Total</span>
                  <strong>{formatearPrecio.format(pedido.total)}</strong>
                </footer>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
