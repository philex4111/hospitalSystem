import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { useTenant } from './contexts/TenantContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import Doctors from './pages/Doctors';
import Appointments from './pages/Appointments';
import Settings from './pages/Settings';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return <>{children}</>;
}

function App() {
  const { features, isLoading: tenantLoading } = useTenant();
  if (tenantLoading) {
    return <div className="flex items-center justify-center h-screen">Loading tenant config...</div>;
  }
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        {features?.doctorBooking && <Route path="patients" element={<Patients />} />}
        {features?.doctorBooking && <Route path="doctors" element={<Doctors />} />}
        {features?.doctorBooking && <Route path="appointments" element={<Appointments />} />}
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export default App;