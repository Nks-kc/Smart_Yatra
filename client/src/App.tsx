import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import SignupOptions from './pages/SignupOptions';
import DriverSignup from './pages/DriverSignup';
import PassengerSignup from './pages/PassengerSignup';
import DriverDashboard from './pages/DriverDashboard';
import PassengerDashboard from './pages/PassengerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import LoadingSpinner from './components/LoadingSpinner';
import './index.css';

function App() {
  const { loading } = useAuth();

  if (loading) {
    return <LoadingSpinner fullscreen />;
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignupOptions />} />
      <Route path="/signup/driver" element={<DriverSignup />} />
      <Route path="/signup/passenger" element={<PassengerSignup />} />

      {/* Protected Routes - Driver */}
      <Route
        path="/driver/dashboard"
        element={
          <ProtectedRoute requireDriver>
            <DriverDashboard />
          </ProtectedRoute>
        }
      />

      {/* Protected Routes - Passenger */}
      <Route
        path="/passenger/dashboard"
        element={
          <ProtectedRoute requirePassenger>
            <PassengerDashboard />
          </ProtectedRoute>
        }
      />

      {/* Protected Routes - Admin */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute requireAdmin>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* Catch all - redirect to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
