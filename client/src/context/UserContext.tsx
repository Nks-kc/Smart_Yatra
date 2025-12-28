import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { Location, Trip } from '../types';

interface UserContextType {
  walletBalance: number;
  userLocation: Location | null;
  currentTrip: Trip | null;
  startTrip: (trip: Trip) => void;
  endTrip: () => void;
  updateWalletBalance: (amount: number) => void;
}

const UserContext = createContext<UserContextType | null>(null);

interface UserProviderProps {
  children: ReactNode;
}

export const UserProvider = ({ children }: UserProviderProps) => {
  const [walletBalance, setWalletBalance] = useState(20);
  const [userLocation, setUserLocation] = useState<Location | null>(null);
  const [currentTrip, setCurrentTrip] = useState<Trip | null>(null);

  useEffect(() => {
    // Get user's location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  }, []);

  const startTrip = (trip: Trip) => {
    setCurrentTrip(trip);
  };

  const endTrip = () => {
    setCurrentTrip(null);
  };

  const updateWalletBalance = (amount: number) => {
    setWalletBalance(prev => prev + amount);
  };

  const value: UserContextType = {
    walletBalance,
    userLocation,
    currentTrip,
    startTrip,
    endTrip,
    updateWalletBalance
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = (): UserContextType => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export default UserProvider;
