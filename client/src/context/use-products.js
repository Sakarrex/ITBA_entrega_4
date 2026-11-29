import { useContext } from 'react';
import { ProductsContext } from './contexts.js';

export function useProducts() {
  return useContext(ProductsContext);
}
