import type { ReactElement } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthLoadingScreen } from './auth/AuthLoadingScreen';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children }: { children: ReactElement }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    // Enquanto a sessão é validada, mostramos uma tela de carregamento
    // para evitar piscar a tela protegida ou redirecionar antes da hora.
    return <AuthLoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return children;
};
