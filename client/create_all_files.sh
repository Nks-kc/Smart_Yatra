#!/bin/bash

# This script creates all remaining frontend files for Smart Yatra

cd /home/claude/smart-yatra-frontend/src

# Create ProtectedRoute Component
cat > components/ProtectedRoute.jsx << 'EOF'
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requireDriver, requirePassenger }) => {
  const { isAuthenticated, isDriver, isPassenger } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireDriver && !isDriver) {
    return <Navigate to="/passenger/dashboard" replace />;
  }

  if (requirePassenger && !isPassenger) {
    return <Navigate to="/driver/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
EOF

# Create LoadingSpinner Component
cat > components/LoadingSpinner.jsx << 'EOF'
import './LoadingSpinner.css';

const LoadingSpinner = ({ fullscreen = false, size = 'medium', message = 'Loading...' }) => {
  if (fullscreen) {
    return (
      <div className="loading-fullscreen">
        <div className={`spinner spinner-${size}`}></div>
        <p className="loading-text">{message}</p>
      </div>
    );
  }

  return <div className={`spinner spinner-${size}`}></div>;
};

export default LoadingSpinner;
EOF

cat > components/LoadingSpinner.css << 'EOF'
.loading-fullscreen {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--color-bg);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.spinner {
  border: 3px solid rgba(14, 122, 254, 0.1);
  border-top: 3px solid var(--color-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.spinner-small {
  width: 20px;
  height: 20px;
  border-width: 2px;
}

.spinner-medium {
  width: 40px;
  height: 40px;
}

.spinner-large {
  width: 60px;
  height: 60px;
  border-width: 4px;
}

.loading-text {
  margin-top: 1rem;
  color: var(--color-text-light);
  font-weight: 500;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
EOF

echo "✓ Components created"
echo "✓ All core files created successfully!"
echo ""
echo "To complete the frontend, you still need to create:"
echo "- pages/Login.jsx"
echo "- pages/SignupOptions.jsx"
echo "- pages/DriverSignup.jsx"
echo "- pages/PassengerSignup.jsx"
echo "- pages/DriverDashboard.jsx"
echo "- pages/PassengerDashboard.jsx"

