import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useUser } from '../context/UserContext';
import { useApp } from '../context/AppContext';
import { tripService, routeService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import MapComponent from '../components/MapComponent';
import QRCodeDisplay from '../components/QRCodeDisplay';
import { motion, AnimatePresence } from 'framer-motion';
import { generateDriverQRCode, generateTripQRCode } from '../utils/qrCode';
import type { Route, Trip } from '../types';
import './Dashboard.css';

const DriverDashboard = () => {
  const { user, logout } = useAuth();
  const { walletBalance, userLocation, currentTrip, startTrip, endTrip } = useUser();
  const { addNotification } = useApp();

  const [routes, setRoutes] = useState<Route[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [tripActive, setTripActive] = useState<boolean>(false);
  const [qrCodeData, setQrCodeData] = useState<string>('');
  const [driverQRCode, setDriverQRCode] = useState<string>('');
  const [showMap, setShowMap] = useState<boolean>(false);
  const [tripStartTime, setTripStartTime] = useState<string>('');
  const [selectedRouteName, setSelectedRouteName] = useState<string>('');

  useEffect(() => {
    loadRoutes();
    checkCurrentTrip();
    
    // Generate driver QR code on mount
    if (user?.userId) {
      const driverQR = generateDriverQRCode(user.userId);
      setDriverQRCode(driverQR);
    }
  }, [user]);

  // Update location periodically when trip is active
  useEffect(() => {
    if (tripActive && userLocation && currentTrip) {
      const interval = setInterval(async () => {
        try {
          await tripService.updateLocation(currentTrip._id, userLocation);
        } catch (error) {
          console.error('Failed to update location:', error);
        }
      }, 10000); // Update every 10 seconds

      return () => clearInterval(interval);
    }
  }, [tripActive, userLocation, currentTrip]);

  const loadRoutes = async () => {
    try {
      const response = await routeService.getAllRoutes();
      setRoutes(response.data.data || []);
    } catch (error) {
      console.error('Failed to load routes:', error);
    }
  };

  const checkCurrentTrip = async () => {
    try {
      const response = await tripService.getCurrentTrip();
      if (response.data.data?.trip) {
        setTripActive(true);
        setShowMap(true);
        const trip = response.data.data.trip;
        startTrip(trip);
        const qrData = generateTripQRCode(trip._id, user?.userId || '', trip.routeId);
        setQrCodeData(qrData);
        setTripStartTime(new Date(trip.startTime).toLocaleString());
        
        // Find route name
        const route = routes.find(r => r._id === trip.routeId);
        if (route) setSelectedRouteName(route.name);
      }
    } catch (error) {
      console.log('No active trip');
    }
  };

  const handleStartTrip = async () => {
    console.log('🚀 Start Trip clicked');
    console.log('Selected Route:', selectedRoute);
    console.log('User Location:', userLocation);

    if (!selectedRoute) {
      alert('⚠️ Please select a route first');
      return;
    }

    if (!userLocation) {
      alert('⚠️ Unable to get your location. Please enable GPS.');
      return;
    }

    setLoading(true);
    console.log('📡 Calling API to start trip...');

    try {
      const response = await tripService.startTrip({
        routeId: selectedRoute,
        startLocation: userLocation
      });

      console.log('✅ API Response:', response.data);

      if (response.data.data?.trip) {
        const trip = response.data.data.trip;
        console.log('✅ Trip started:', trip);
        
        const qrData = generateTripQRCode(trip._id, user?.userId || '', selectedRoute);
        const route = routes.find(r => r._id === selectedRoute);
        
        // Update ALL state at once to trigger re-render
        setTripActive(true);
        setShowMap(true);
        setQrCodeData(qrData);
        setTripStartTime(new Date().toLocaleString());
        setSelectedRouteName(route?.name || 'Unknown Route');
        startTrip(trip);
        
        console.log('🗺️ State updated - switching to map view');
        
        addNotification({
          type: 'success',
          message: '🚀 Trip started! Tracking your location...'
        });
        
        alert('✅ Trip started successfully! Map view loading...');
      }
    } catch (error: any) {
      console.error('❌ Start trip error:', error);
      alert('❌ Failed to start trip: ' + (error.response?.data?.message || error.message));
      addNotification({
        type: 'error',
        message: error.response?.data?.message || 'Failed to start trip'
      });
    } finally {
      setLoading(false);
      console.log('Loading set to false');
    }
  };

  const handleEndTrip = async () => {
    if (!currentTrip) return;
    
    setLoading(true);
    try {
      await tripService.endTrip(currentTrip._id);
      setTripActive(false);
      setShowMap(false);
      endTrip();
      setQrCodeData('');
      setTripStartTime('');
      setSelectedRouteName('');
      setSelectedRoute('');
      addNotification({
        type: 'success',
        message: '✅ Trip ended successfully!'
      });
      alert('✅ Trip ended successfully!');
    } catch (error) {
      addNotification({
        type: 'error',
        message: 'Failed to end trip'
      });
    } finally {
      setLoading(false);
    }
  };

  // Log current state for debugging
  useEffect(() => {
    console.log('🎨 State changed - showMap:', showMap, 'tripActive:', tripActive);
  }, [showMap, tripActive]);

  // Route Selection View
  if (!showMap) {
    return (
      <div className="dashboard driver-dashboard">
        {/* Header */}
        <motion.header 
          className="dashboard-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="container">
            <div className="header-content">
              <div>
                <h1>🚌 Driver Dashboard</h1>
                <p>Welcome back, {user?.username}</p>
              </div>
              <div className="header-actions">
                <div className="wallet-info">
                  <span className="wallet-label">Wallet</span>
                  <span className="wallet-amount">Rs. {walletBalance}</span>
                </div>
                <button onClick={logout} className="btn btn-outline">
                  Logout
                </button>
              </div>
            </div>
          </div>
        </motion.header>

        {/* Main Content */}
        <div className="dashboard-content container">
          <div className="dashboard-grid">
            {/* Route Selection Card */}
            <motion.div 
              className="card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              style={{ gridColumn: '1 / -1', maxWidth: '600px', margin: '0 auto', width: '100%' }}
            >
              <h2>🗺️ Start Your Trip</h2>
              <p style={{ color: '#6B7280', marginBottom: '20px' }}>
                Select your route and start tracking
              </p>
              
              <div className="input-group">
                <label className="input-label">Choose your route</label>
                <select 
                  className="input-field"
                  value={selectedRoute}
                  onChange={(e) => setSelectedRoute(e.target.value)}
                  disabled={loading}
                  style={{ fontSize: '16px', padding: '12px' }}
                >
                  <option value="">-- Select a route --</option>
                  {routes.map((route) => (
                    <option key={route._id || route.routeId} value={route._id}>
                      {route.name}
                    </option>
                  ))}
                </select>
              </div>

              {selectedRoute && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  style={{ 
                    marginTop: '20px',
                    padding: '15px',
                    background: '#F0F9FF',
                    borderRadius: '8px',
                    border: '1px solid #BAE6FD'
                  }}
                >
                  <p style={{ fontSize: '14px', color: '#0369A1', marginBottom: '10px' }}>
                    📍 <strong>GPS Status:</strong> {userLocation ? '✅ Ready' : '⏳ Waiting for location...'}
                  </p>
                  {userLocation && (
                    <p style={{ fontSize: '12px', color: '#075985' }}>
                      Location: {userLocation.latitude.toFixed(4)}, {userLocation.longitude.toFixed(4)}
                    </p>
                  )}
                </motion.div>
              )}

              <button
                className="btn btn-primary btn-full"
                onClick={handleStartTrip}
                disabled={!selectedRoute || !userLocation || loading}
                style={{ 
                  marginTop: '20px',
                  padding: '15px',
                  fontSize: '18px',
                  fontWeight: '600'
                }}
              >
                {loading ? (
                  <>
                    <LoadingSpinner /> Starting...
                  </>
                ) : (
                  <>🚀 Start Trip &amp; Go Live</>
                )}
              </button>

              {!userLocation && (
                <p style={{ 
                  marginTop: '15px', 
                  fontSize: '14px', 
                  color: '#EF4444',
                  textAlign: 'center'
                }}>
                  ⚠️ Waiting for GPS location... Please enable location services.
                </p>
              )}
            </motion.div>

            {/* Driver QR Code */}
            <motion.div 
              className="card"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15 }}
              style={{ gridColumn: '1 / -1', maxWidth: '400px', margin: '20px auto', width: '100%' }}
            >
              <h2>Your Driver QR Code</h2>
              <p style={{ fontSize: '14px', color: '#6B7280', marginBottom: '15px' }}>
                Passengers can scan this to identify you
              </p>
              {driverQRCode && <QRCodeDisplay data={driverQRCode} size={200} />}
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  // Live Tracking View (When trip is active)
  return (
    <div className="dashboard driver-dashboard" style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Compact Header */}
      <header 
        className="dashboard-header"
        style={{ 
          padding: '10px 0',
          background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)'
        }}
      >
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '18px', color: 'white' }}>🚌 Trip Active</h2>
              <p style={{ margin: 0, fontSize: '12px', color: 'rgba(255,255,255,0.9)' }}>
                {selectedRouteName}
              </p>
            </div>
            <button
              onClick={handleEndTrip}
              disabled={loading}
              style={{
                background: '#EF4444',
                color: 'white',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              {loading ? 'Ending...' : '⏹️ End Trip'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Map Area */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        {userLocation ? (
          <MapComponent 
            center={userLocation} 
            height="100%"
            zoom={16}
            markers={[{
              location: userLocation,
              label: '🚌 You are here',
              color: '#10B981'
            }]}
          />
        ) : (
          <div style={{ 
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#F3F4F6'
          }}>
            <div style={{ textAlign: 'center' }}>
              <LoadingSpinner />
              <p style={{ marginTop: '10px', color: '#6B7280' }}>
                Getting your location...
              </p>
            </div>
          </div>
        )}

        {/* Floating Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            position: 'absolute',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'white',
            borderRadius: '12px',
            padding: '15px 20px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            minWidth: '280px',
            zIndex: 1000
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <div style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: '#10B981',
              animation: 'pulse 2s infinite'
            }} />
            <span style={{ fontWeight: '600', fontSize: '14px' }}>Live Tracking Active</span>
          </div>
          <div style={{ fontSize: '12px', color: '#6B7280' }}>
            <p style={{ margin: '5px 0' }}>Started: {tripStartTime}</p>
            {userLocation && (
              <p style={{ margin: '5px 0' }}>
                📍 {userLocation.latitude.toFixed(4)}, {userLocation.longitude.toFixed(4)}
              </p>
            )}
          </div>
        </motion.div>

        {/* QR Code Button */}
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            // Toggle QR code visibility
            const qrModal = document.getElementById('qr-modal');
            if (qrModal) {
              qrModal.style.display = qrModal.style.display === 'none' ? 'flex' : 'none';
            }
          }}
          style={{
            position: 'absolute',
            bottom: '30px',
            right: '20px',
            background: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '50%',
            width: '60px',
            height: '60px',
            fontSize: '24px',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          📱
        </motion.button>
      </div>

      {/* QR Code Modal */}
      <div
        id="qr-modal"
        style={{
          display: 'none',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.8)',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          padding: '20px'
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            e.currentTarget.style.display = 'none';
          }
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{
            background: 'white',
            borderRadius: '16px',
            padding: '30px',
            maxWidth: '400px',
            width: '100%',
            textAlign: 'center'
          }}
        >
          <h2 style={{ marginBottom: '15px' }}>Trip QR Code</h2>
          <p style={{ fontSize: '14px', color: '#6B7280', marginBottom: '20px' }}>
            Passengers scan this to board your bus
          </p>
          {qrCodeData && <QRCodeDisplay data={qrCodeData} size={250} />}
          <button
            onClick={() => {
              const qrModal = document.getElementById('qr-modal');
              if (qrModal) qrModal.style.display = 'none';
            }}
            style={{
              marginTop: '20px',
              background: '#6B7280',
              color: 'white',
              border: 'none',
              padding: '10px 24px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            Close
          </button>
        </motion.div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.5;
            transform: scale(1.2);
          }
        }
      `}</style>
    </div>
  );
};

export default DriverDashboard;
