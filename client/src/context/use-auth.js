import { useContext } from 'react';
import { AuthContext } from './contexts.js';

export function useAuth() {
  return useContext(AuthContext);
}
