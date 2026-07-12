import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, MemoryRouter, Navigate, Route, Routes } from 'react-router-dom';
import { store } from '@/store';
import { Layout } from '@/components/layout/Layout';
import { RequireAdmin, RequireAuth } from '@/components/routes/Guards';
import { forceDarkMode } from '@/hooks/useTheme';
import Admin from '@/pages/Admin';
import Dashboard from '@/pages/Dashboard';
import EngineerAnalytics from '@/pages/EngineerAnalytics';
import LeaderSquads from '@/pages/LeaderSquads';
import Login from '@/pages/Login';
import People from '@/pages/People';
import Search from '@/pages/Search';
import SquadDetail from '@/pages/SquadDetail';
import SquadMembers from '@/pages/SquadMembers';
import SquadMetrics from '@/pages/SquadMetrics';
import Squads from '@/pages/Squads';
import '@/styles/globals.css';

interface AppProps {
  /** Standalone owns the URL bar; embedded in the shell we keep history in memory. */
  standalone?: boolean;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />

      <Route
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/squads" element={<Squads />} />
        <Route path="/squads/:id" element={<SquadDetail />} />
        <Route path="/squads/:id/members" element={<SquadMembers />} />
        <Route path="/squads/:id/metrics" element={<SquadMetrics />} />
        <Route path="/squads/:id/engineer-analytics" element={<EngineerAnalytics />} />
        <Route path="/people" element={<People />} />
        <Route path="/search" element={<Search />} />
        <Route path="/leaders/:type/:id" element={<LeaderSquads />} />
        <Route
          path="/admin"
          element={
            <RequireAdmin>
              <Admin />
            </RequireAdmin>
          }
        />
      </Route>

      <Route path="/org-map" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App({ standalone = false }: AppProps) {
  useEffect(() => {
    forceDarkMode();
  }, []);

  const Router = standalone ? BrowserRouter : MemoryRouter;

  return (
    <Provider store={store}>
      <Router>
        <AppRoutes />
      </Router>
    </Provider>
  );
}
