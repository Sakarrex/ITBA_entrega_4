import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/use-auth.js';
import { useCart } from '../../../context/use-cart.js';
import menuIcon from '../../../assets/icons/menu.svg';
import shoppingCartIcon from '../../../assets/icons/shopping_cart.svg';
import './Navbar.css';

function Navbar() {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const { cantidadTotal } = useCart();
  const { usuario, cargando, estaAutenticado, esAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function cerrarMenu() {
    setMenuAbierto(false);
  }

  function cerrarSesion() {
    logout();
    cerrarMenu();
    navigate('/', { replace: true });
  }

  function manejarNavegacion() {
    cerrarMenu();
  }

  return (
    <header className="site-header">
      <nav className="nav">
        <button
          className="nav-toggle"
          type="button"
          aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuAbierto}
          aria-controls="nav-menu"
          onClick={() => setMenuAbierto((abierto) => !abierto)}
        >
          <img src={menuIcon} alt="" width="24" height="24" />
        </button>

        <Link className="nav-logo" to="/" onClick={manejarNavegacion}>
          <img src="/logo.svg" alt="" width="44" height="44" />
          <span className="nav-logo-text">Hermanos Jota</span>
        </Link>

        <div className="nav-actions">
          <Link
            className="nav-cart"
            to="/carrito"
            aria-label={`Ver carrito de compras, ${cantidadTotal} productos`}
            onClick={manejarNavegacion}
          >
            <img src={shoppingCartIcon} alt="" width="24" height="24" />
            <span className="nav-cart-count" id="cart-count">
              {cantidadTotal}
            </span>
          </Link>
        </div>

        <ul
          className={`nav-menu${menuAbierto ? ' is-open' : ''}`}
          id="nav-menu"
        >
          <li>
            <Link to="/" onClick={manejarNavegacion}>
              Inicio
            </Link>
          </li>
          <li>
            <Link to="/productos" onClick={manejarNavegacion}>
              Catálogo
            </Link>
          </li>
          <li>
            <Link to="/contacto" onClick={manejarNavegacion}>
              Contacto
            </Link>
          </li>
          {esAdmin && (
            <li>
              <Link to="/admin" onClick={manejarNavegacion}>
                Admin
              </Link>
            </li>
          )}
          {!cargando &&
            (estaAutenticado ? (
              <>
                <li>
                  <Link
                    className="nav-user-link"
                    to="/perfil"
                    onClick={manejarNavegacion}
                  >
                    <img src="/assets/icons/account_circle.svg" alt="" />
                    <span>{usuario.nombre}</span>
                  </Link>
                </li>
                <li>
                  <Link to="/mis-pedidos" onClick={manejarNavegacion}>
                    Mis pedidos
                  </Link>
                </li>
                <li>
                  <button
                    className="nav-logout"
                    type="button"
                    onClick={cerrarSesion}
                  >
                    Cerrar sesión
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link
                    to="/login"
                    state={{ from: location }}
                    onClick={manejarNavegacion}
                  >
                    Ingresar
                  </Link>
                </li>
                <li>
                  <Link to="/registro" onClick={manejarNavegacion}>
                    Registrarse
                  </Link>
                </li>
              </>
            ))}
        </ul>
      </nav>
    </header>
  );
}

export default Navbar;
