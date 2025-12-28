import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import type { User, SignupData } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (userData: SignupData) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isAuthenticated: boolean;
  isDriver: boolean;
  isPassenger: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Configure axios defaults
  const API_BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:8000/api/v1';
  
  useEffect(() => {
    // Set axios defaults once
    axios.defaults.baseURL = API_BASE_URL;
    axios.defaults.withCredentials = true;
    axios.defaults.headers.common['Content-Type'] = 'application/json';
    
    console.log('API Base URL configured:', API_BASE_URL);
    
    checkAuth();
    
    // Setup token refresh - every 50 minutes
    const refreshInterval = setInterval(refreshToken, 50 * 60 * 1000);
    return () => clearInterval(refreshInterval);
  }, []);

  // Check if user is authenticated on app load
  const checkAuth = async () => {
    try {
      const accessToken = localStorage.getItem('accessToken');
      const storedUser = localStorage.getItem('user');
      
      console.log('Checking auth - Token exists:', !!accessToken, 'User exists:', !!storedUser);
      
      if (accessToken && storedUser) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        const parsedUser = JSON.parse(storedUser) as User;
        setUser(parsedUser);
        console.log('Auth restored for user:', parsedUser.role);
      } else {
        console.log('No auth data found');
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      clearAuth();
    } finally {
      setLoading(false);
    }
  };

  // Clear authentication data
  const clearAuth = () => {
    console.log('Clearing auth data');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  // Refresh access token
  const refreshToken = async () => {
    try {
      const storedRefreshToken = localStorage.getItem('refreshToken');
      
      if (!storedRefreshToken) {
        console.log('No refresh token available');
        return;
      }

      console.log('Attempting to refresh token...');
      const response = await axios.post('/auth/refresh', {
        refreshToken: storedRefreshToken
      });
      
      const { accessToken } = response.data.data;
      
      localStorage.setItem('accessToken', accessToken);
      axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      console.log('Token refreshed successfully');
    } catch (error) {
      console.error('Token refresh failed:', error);
      clearAuth();
      navigate('/login');
    }
  };

  // Login function
  const login = async (email: string, password: string) => {
    try {
      console.log('Attempting login to:', `${API_BASE_URL}/auth/login`);
      console.log('Login credentials:', { email, password: '***' });
      
      const response = await axios.post('/auth/login', { email, password });
      console.log('Login response:', response.data);
      
      const { tokens, user: userData } = response.data.data;
      
      // Store authentication data
      localStorage.setItem('accessToken', tokens.accessToken);
      localStorage.setItem('refreshToken', tokens.refreshToken);
      localStorage.setItem('user', JSON.stringify(userData));
      axios.defaults.headers.common['Authorization'] = `Bearer ${tokens.accessToken}`;
      
      setUser(userData);
      
      console.log('Login successful, user role:', userData.role);
      console.log('Stored tokens and user data');
      
      // Small delay to ensure state is updated
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Navigate based on role
      if (userData.role === 'driver') {
        console.log('Navigating to driver dashboard');
        navigate('/driver/dashboard', { replace: true });
      } else if (userData.role === 'passenger') {
        console.log('Navigating to passenger dashboard');
        navigate('/passenger/dashboard', { replace: true });
      } else if (userData.role === 'admin') {
        console.log('Navigating to admin dashboard');
        navigate('/admin/dashboard', { replace: true });
      }
      
      return { success: true };
    } catch (error: any) {
      console.error('Login failed:', error);
      console.error('Error details:', error.response?.data);
      return { 
        success: false, 
        error: error.response?.data?.message || error.message || 'Login failed. Please check your credentials.' 
      };
    }
  };

  // Signup function
  const signup = async (userData: SignupData) => {
    try {
      console.log('Attempting signup to:', `${API_BASE_URL}/auth/signup`);
      console.log('Signup data:', { ...userData, password: '***', confirmPassword: '***' });
      
      const response = await axios.post('/auth/signup', userData);
      console.log('Signup response:', response.data);
      
      return { success: true };
    } catch (error: any) {
      console.error('Signup failed:', error);
      console.error('Error details:', error.response?.data);
      return { 
        success: false, 
        error: error.response?.data?.message || error.message || 'Signup failed. Please try again.' 
      };
    }
  };

  // Logout function
  const logout = () => {
    console.log('Logging out user');
    clearAuth();
    navigate('/login');
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    signup,
    logout,
    isAuthenticated: !!user,
    isDriver: user?.role === 'driver',
    isPassenger: user?.role === 'passenger',
    isAdmin: user?.role === 'admin',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthProvider;
