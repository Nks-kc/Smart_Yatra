import axios, { AxiosInstance } from 'axios';
import type { ApiResponse, SignupData, LoginData, Route, BusStop, Trip, Location } from '../types';

const API_BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:8000/api/v1';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true
});

// Request interceptor to add accessToken
api.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // If 401 and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        // Try to refresh token
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken
          });
          
          const { accessToken } = response.data.data;
          localStorage.setItem('accessToken', accessToken);
          
          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        // Clear auth and redirect to login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth Services
export const authService = {
  login: (email: string, password: string) => 
    api.post('/auth/login', { email, password }),
  
  signup: (userData: SignupData) => 
    api.post('/auth/signup', userData),
  
  refresh: () => 
    api.post('/auth/refresh'),
  
  logout: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }
};

// Route Services
export const routeService = {
  getAllRoutes: () => api.get<ApiResponse<Route[]>>('/route'),
  getRouteById: (id: string) => api.get<ApiResponse<Route>>(`/route/${id}`),
  createRoute: (routeData: Partial<Route>) => api.post<ApiResponse<Route>>('/route', routeData),
  updateRoute: (id: string, routeData: Partial<Route>) => api.put<ApiResponse<Route>>(`/route/${id}`, routeData),
  deleteRoute: (id: string) => api.delete<ApiResponse>(`/route/${id}`)
};

// Trip Services
export const tripService = {
  startTrip: (tripData: { routeId: string; startLocation: Location }) => 
    api.post<ApiResponse<Trip>>('/trip/start', tripData),
  
  endTrip: (tripId: string) => 
    api.post<ApiResponse>(`/trip/${tripId}/end`),
  
  getCurrentTrip: () => 
    api.get<ApiResponse<{ trip: Trip }>>('/trip/current'),
  
  updateLocation: (tripId: string, location: Location) => 
    api.put<ApiResponse>(`/trip/${tripId}/location`, location),
  
  scanQRCode: (qrData: any) => 
    api.post<ApiResponse>('/trip/scan', qrData)
};

// Vehicle Services
export const vehicleService = {
  getAllVehicles: () => api.get<ApiResponse>('/vehicle'),
  getVehicleById: (id: string) => api.get<ApiResponse>(`/vehicle/${id}`),
  createVehicle: (vehicleData: any) => api.post<ApiResponse>('/vehicle', vehicleData),
  updateVehicle: (id: string, vehicleData: any) => api.put<ApiResponse>(`/vehicle/${id}`, vehicleData)
};

// Bus Stop Services
export const busStopService = {
  getAllBusStops: () => api.get<ApiResponse<BusStop[]>>('/busstop'),
  getBusStopById: (id: string) => api.get<ApiResponse<BusStop>>(`/busstop/${id}`),
  createBusStop: (busStopData: Partial<BusStop>) => api.post<ApiResponse<BusStop>>('/busstop', busStopData),
  updateBusStop: (id: string, busStopData: Partial<BusStop>) => api.put<ApiResponse<BusStop>>(`/busstop/${id}`, busStopData),
  deleteBusStop: (id: string) => api.delete<ApiResponse>(`/busstop/${id}`)
};

// User Services
export const userService = {
  getCurrentUser: () => api.get<ApiResponse>('/user/me'),
  updateProfile: (userData: any) => api.put<ApiResponse>('/user/profile', userData)
};

// Wallet Services
export const walletService = {
  getBalance: () => api.get<ApiResponse>('/wallet/balance'),
  addFunds: (amount: number) => api.post<ApiResponse>('/wallet/add-funds', { amount }),
  getTransactions: () => api.get<ApiResponse>('/wallet/transactions'),
  processPayment: (tripId: string, amount: number) => api.post<ApiResponse>('/wallet/pay', { tripId, amount })
};

// Bus Services
export const busService = {
  getActiveBuses: () => api.get<ApiResponse>('/buses/active'),
  getBusByRoute: (routeId: string) => api.get<ApiResponse>(`/buses/route/${routeId}`),
  updateBusLocation: (busId: string, location: Location) => api.put<ApiResponse>(`/buses/${busId}/location`, location)
};

// Location Services
export const locationService = {
  getDestinations: () => api.get<ApiResponse>('/locations/destinations'),
  searchLocation: (query: string) => api.get<ApiResponse>(`/locations/search?q=${query}`),
  calculateFare: (origin: Location, destination: Location) => 
    api.post<ApiResponse>('/locations/calculate-fare', { origin, destination })
};

// Passenger Trip Services (Fare System)
export const passengerTripService = {
  scanBoarding: (qrData: string, location: Location) =>
    api.post<ApiResponse>('/passenger-trip/board', { qrData, location }),
  
  scanExit: (qrData: string, location: Location) =>
    api.post<ApiResponse>('/passenger-trip/exit', { qrData, location }),
  
  getCurrentTrip: () =>
    api.get<ApiResponse>('/passenger-trip/current'),
  
  getTripHistory: () =>
    api.get<ApiResponse>('/passenger-trip/history'),
  
  payForTrip: (tripId: string) =>
    api.post<ApiResponse>(`/passenger-trip/${tripId}/pay`)
};

export default api;
