import { useEffect } from 'react';
import {
  BrowserRouter,
  Route,
  Routes,
  Outlet,
  useLocation,
} from 'react-router-dom';

import Navbar from './shared/components/navbar/Navbar.jsx';
import Footer from './shared/components/footer/Footer.jsx';
import ProtectedRoute from './shared/components/protected-route/ProtectedRoute.jsx';
import AdminPage from './pages/admin/admin-page.jsx';
import CreateProductPage from './pages/admin/create-product-page.jsx';
import EditProductPage from './pages/admin/edit-product-page.jsx';
import LoginPage from './pages/auth/login-page.jsx';
import RegisterPage from './pages/auth/register-page.jsx';
import CartPage from './pages/cart-page/cart-page.jsx';
import ContactPage from './pages/contact-page/contact-page.jsx';
import HomePage from './pages/home-page/home-page.jsx';
import OrdersPage from './pages/orders/orders-page.jsx';
import ProductDetailPage from './pages/product-detail/product-detail-page.jsx';
import ProductsPage from './pages/product-list/products-page.jsx';
import ProfilePage from './pages/profile/profile-page.jsx';
import { useCart } from './context/use-cart.js';

function AppLayout() {
  const { pathname } = useLocation();
  const { cantidadTotal } = useCart();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Navbar cantidadCarrito={cantidadTotal} />

      <main>
        <Outlet />
      </main>

      <Footer />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="productos" element={<ProductsPage />} />
          <Route path="productos/:productoId" element={<ProductDetailPage />} />
          <Route path="carrito" element={<CartPage />} />
          <Route path="contacto" element={<ContactPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="registro" element={<RegisterPage />} />

          {/* Requieren sesión iniciada */}
          <Route element={<ProtectedRoute />}>
            <Route path="perfil" element={<ProfilePage />} />
            <Route path="mis-pedidos" element={<OrdersPage />} />
          </Route>

          {/* Requieren rol admin */}
          <Route element={<ProtectedRoute rol="admin" />}>
            <Route path="admin" element={<AdminPage />} />
            <Route
              path="admin/crear-producto"
              element={<CreateProductPage />}
            />
            <Route
              path="admin/editar-producto/:productoId"
              element={<EditProductPage />}
            />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
