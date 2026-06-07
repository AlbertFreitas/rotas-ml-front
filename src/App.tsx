import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthLoadingScreen } from './components/auth/AuthLoadingScreen';
import { useAuth } from './context/AuthContext';
import { DashboardHomePage } from './pages/DashboardHomePage';
import { LegacyRedirectPage } from './pages/LegacyRedirectPage';
import { LoginPage } from './pages/LoginPage';
import { NewRoutePage } from './pages/NewRoutePage';
import { ReportsPage } from './pages/ReportsPage';
import { RoutesPage } from './pages/RoutesPage';
import { SettingsPage } from './pages/SettingsPage';

function App() {
  const { user, loading } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={loading ? <AuthLoadingScreen /> : user ? <Navigate to="/" replace /> : <LoginPage />}
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<LegacyRedirectPage />} />
        <Route path="dashboard" element={<DashboardHomePage />} />
        <Route path="nova-rota" element={<NewRoutePage />} />
        <Route path="rotas" element={<RoutesPage />} />
        <Route path="relatorios" element={<ReportsPage />} />
        <Route path="configuracoes" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={loading ? <AuthLoadingScreen /> : <Navigate to={user ? '/' : '/login'} replace />} />
    </Routes>
  );
}

export default App;
