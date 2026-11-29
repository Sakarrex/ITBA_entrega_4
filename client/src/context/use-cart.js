import { useContext } from 'react';
import { CartContext } from './contexts.js';

export function useCart() {
  return useContext(CartContext);
}
