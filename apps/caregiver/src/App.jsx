import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAppStore } from './store/useAppStore';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import SchedulePage from './pages/SchedulePage';
import ProfilePage from './pages/ProfilePage';

const ProtectedLayout = ({ children }) => {
  const caregiver = useAppStore((state) => state.caregiver);

  if (!caregiver) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
};

const App = () => {
  const restoreAuth = useAppStore((state) => state.restoreAuth);
  const stopPolling = useAppStore((state) => state.stopPolling);
  const location = useLocation();

  useEffect(() => {
    restoreAuth();
    return () => stopPolling();
  }, [restoreAuth, stopPolling]);

  return (
    <Routes location={location} key={location.pathname}>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/dashboard" element={<ProtectedLayout><DashboardPage /></ProtectedLayout>} />
      <Route path="/schedule" element={<ProtectedLayout><SchedulePage /></ProtectedLayout>} />
      <Route path="/profile" element={<ProtectedLayout><ProfilePage /></ProtectedLayout>} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default App;
