import { createContext } from 'react';

// Los contextos viven separados de sus providers para que Vite
// pueda recargar los componentes sin perder el estado.
export const ProductsContext = createContext(null);
export const CartContext = createContext(null);
export const AuthContext = createContext(null);
