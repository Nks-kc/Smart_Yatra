export interface User {
  userId: string;
  username: string;
  email: string;
  role: 'driver' | 'passenger' | 'admin';
  walletBalance?: number;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    tokens: {
      accessToken: string;
      refreshToken?: string;
    };
    user: User;
  };
}

export interface SignupData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: 'driver' | 'passenger' | 'admin';
}

export interface LoginData {
  email: string;
  password: string;
}

export interface Location {
  latitude: number;
  longitude: number;
  name?: string;
}

export interface Route {
  _id?: string;
  routeId?: string;
  name: string;
  startPoint: string;
  endPoint: string;
  distance?: number;
  stops?: string[];
  isActive?: boolean;
}

export interface BusStop {
  _id?: string;
  busStopId?: string;
  name: string;
  location: Location;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}

export interface Trip {
  _id: string;
  routeId: string;
  driverId: string;
  startTime: string;
  endTime?: string;
  status: 'active' | 'completed';
  currentLocation?: Location;
}

export interface PassengerTrip {
  _id?: string;
  tripId: string;
  passengerId: string;
  driverId: string;
  routeId: string;
  boardingStop: {
    name: string;
    location: Location;
    timestamp: Date;
  };
  exitStop?: {
    name: string;
    location: Location;
    timestamp: Date;
  };
  distance?: number;
  fare?: number;
  fareBreakdown?: {
    distance: number;
    baseFare: number;
    additionalFare: number;
    totalFare: number;
    breakdown: string;
  };
  status: 'boarded' | 'completed' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'failed';
}
