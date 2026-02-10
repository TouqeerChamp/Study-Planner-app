// src/hooks/useAuth.js
import { useAuth as useAuthProvider } from '../context/AuthContext';

export const useAuth = () => {
  return useAuthProvider();
};