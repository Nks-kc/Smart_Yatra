import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useUser } from '../context/UserContext';
import { passengerTripService } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import MapComponent from '../components/MapComponent';
import QRScanner from '../components/QRScanner';
import './Dashboard.css';

interface ActiveTrip {
  tripId: string;
  boardingLocation: string;
  boardingTime: string;
  status: string;
}

interface CompletedTrip {
  tripId: string;
  boardingLocation: string;
  exitLocation: string;
  distance: number;
  fare: number;
  fareBreakdown: any;
  paymentStatus: string;
}

const PassengerDashboard = () => {
  const { user, logout } = useAuth();
  const { userLocation } = useUser();
  const [showScanner, setShowScanner] = useState(false);
  const [activeTrip, setActiveTrip] = useState<ActiveTrip | null>(null);
  const [completedTrip, setCompletedTrip] = useState<CompletedTrip | null>(null);
  const [tripHistory, setTripHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [scanMode, setScanMode] = useState<'boarding' | 'exit'>('boarding');

  useEffect(() => {
    loadCurrentTrip();
    loadTripHistory();
  }, []);

  const loadCurrentTrip = async () => {
    try {
      const response = await passengerTripService.getCurrentTrip();
      if (response.data.data) {
        setActiveTrip(response.data.data);
        setScanMode('exit'); // If there's an active trip, next scan is exit
      } else {
        setActiveTrip(null);
        setScanMode('boarding'); // No active trip, next scan is boarding
      }
    } catch (error) {
      console.error('Failed to load current trip:', error);
    }
  };

  const loadTripHistory = async () => {
    try {
      const response = await passengerTripService.getTripHistory();
      if (response.data.data) {
        setTripHistory(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load trip history:', error);
    }
  };

  const handleScan = async (qrData: string) => {
    if (!userLocation) {
      alert('⚠️ Location not available. Please enable location services.');
      setShowScanner(false);
      return;
    }

    setLoading(true);

    try {
      if (scanMode === 'boarding') {
        // First scan - boarding
        const response = await passengerTripService.scanBoarding(qrData, userLocation);
        alert('✅ ' + response.data.message);
        await loadCurrentTrip();
      } else {
        // Second scan - exit
        const response = await passengerTripService.scanExit(qrData, userLocation);
        setCompletedTrip(response.data.data);
        await loadCurrentTrip();
        await loadTripHistory();
      }
    } catch (error: any) {
      console.error('Scan error:', error);
      alert('❌ ' + (error.response?.data?.message || 'Scan failed. Please try again.'));
    } finally {
      setLoading(false);
      setShowScanner(false);
    }
  };

  const handleCloseScanner = () => {
    setShowScanner(false);
    // Force stop all video streams
    navigator.mediaDevices.getUserMedia({ video: true })
      .then(stream => {
        stream.getTracks().forEach(track => {
          track.stop();
          console.log('Camera track stopped');
        });
      })
      .catch(() => {
        // Ignore if no stream
      });
  };

  const handlePayment = async (tripId: string) => {
    setLoading(true);
    try {
      const response = await passengerTripService.payForTrip(tripId);
      alert('✅ ' + response.data.message);
      setCompletedTrip(null);
      await loadTripHistory();
    } catch (error: any) {
      alert('❌ Payment failed: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard passenger-dashboard">
      {/* Header */}
      <header className="dashboard-header" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
        <div className="container">
          <div className="header-content">
            <div>
              <h1>🚌 Passenger Dashboard</h1>
              <p>Welcome back, {user?.username}</p>
            </div>
            <button onClick={logout} className="btn btn-outline" style={{ color: 'white', borderColor: 'white' }}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="dashboard-content container">
        {/* Active Trip Card */}
        {activeTrip && !completedTrip && (
          <motion.div 
            className="card trip-active-card"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              marginBottom: '20px'
            }}
          >
            <h2 style={{ color: 'white', marginBottom: '15px' }}>🚌 Active Trip</h2>
            <div style={{ fontSize: '16px' }}>
              <p><strong>Boarding Location:</strong> {activeTrip.boardingLocation}</p>
              <p><strong>Boarding Time:</strong> {new Date(activeTrip.boardingTime).toLocaleString()}</p>
              <p style={{ marginTop: '15px', padding: '10px', background: 'rgba(255,255,255,0.2)', borderRadius: '8px' }}>
                ⚠️ <strong>Please scan the QR code again when you exit the bus</strong>
              </p>
            </div>
          </motion.div>
        )}

        {/* Completed Trip - Payment Required */}
        <AnimatePresence>
          {completedTrip && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="card"
              style={{
                background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                color: 'white',
                marginBottom: '20px'
              }}
            >
              <h2 style={{ color: 'white', marginBottom: '20px' }}>✅ Trip Completed!</h2>
              
              <div style={{ background: 'rgba(255,255,255,0.15)', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
                <div style={{ display: 'grid', gap: '10px', fontSize: '15px' }}>
                  <p><strong>From:</strong> {completedTrip.boardingLocation}</p>
                  <p><strong>To:</strong> {completedTrip.exitLocation}</p>
                  <p><strong>Distance:</strong> {completedTrip.distance.toFixed(2)} km</p>
                </div>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.25)', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
                <h3 style={{ color: 'white', marginBottom: '10px', fontSize: '18px' }}>💰 Fare Breakdown</h3>
                <p style={{ fontSize: '14px', marginBottom: '10px' }}>
                  {completedTrip.fareBreakdown?.breakdown}
                </p>
                <div style={{ fontSize: '32px', fontWeight: 'bold', marginTop: '15px' }}>
                  Rs {completedTrip.fare}
                </div>
              </div>

              {completedTrip.paymentStatus === 'pending' && (
                <button
                  className="btn btn-primary"
                  style={{ 
                    width: '100%', 
                    background: 'white', 
                    color: '#10B981',
                    fontSize: '18px',
                    padding: '15px'
                  }}
                  onClick={() => handlePayment(completedTrip.tripId)}
                  disabled={loading}
                >
                  {loading ? 'Processing...' : '💳 Pay Now'}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* QR Scanner Card */}
        {!completedTrip && (
          <div className="card">
            <h2>
              {activeTrip ? '📤 Scan to Exit' : '📥 Scan to Board'}
            </h2>
            <p style={{ color: '#6B7280', marginBottom: '20px' }}>
              {activeTrip 
                ? 'Scan the bus QR code when you exit to complete your trip and see the fare.'
                : 'Scan the bus QR code to board and start your trip.'
              }
            </p>

            <button
              className="btn btn-primary"
              style={{ 
                width: '100%',
                padding: '15px',
                fontSize: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px'
              }}
              onClick={() => setShowScanner(true)}
              disabled={loading}
            >
              <span>📷</span>
              <span>{activeTrip ? 'Scan to Exit' : 'Scan to Board'}</span>
            </button>
          </div>
        )}

        {/* Map */}
        {userLocation && (
          <div className="card">
            <h2>📍 Your Location</h2>
            <MapComponent 
              center={userLocation}
              height="400px"
              zoom={14}
            />
          </div>
        )}

        {/* Trip History */}
        {tripHistory.length > 0 && (
          <div className="card">
            <h2>📊 Trip History</h2>
            <div style={{ marginTop: '20px' }}>
              {tripHistory.map((trip) => (
                <div 
                  key={trip.tripId}
                  style={{
                    padding: '15px',
                    background: '#F9FAFB',
                    borderRadius: '8px',
                    marginBottom: '10px',
                    border: '1px solid #E5E7EB'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <div>
                      <p style={{ fontWeight: '600', marginBottom: '5px' }}>
                        {trip.boardingLocation} → {trip.exitLocation}
                      </p>
                      <p style={{ fontSize: '12px', color: '#6B7280' }}>
                        {new Date(trip.boardingTime).toLocaleDateString()}
                      </p>
                      <p style={{ fontSize: '14px', marginTop: '5px' }}>
                        Distance: {trip.distance?.toFixed(2)} km
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#10B981' }}>
                        Rs {trip.fare}
                      </p>
                      <span style={{
                        fontSize: '12px',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        background: trip.paymentStatus === 'paid' ? '#D1FAE5' : '#FEE2E2',
                        color: trip.paymentStatus === 'paid' ? '#065F46' : '#991B1B'
                      }}>
                        {trip.paymentStatus === 'paid' ? '✓ Paid' : '⏳ Pending'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Fare Info Card */}
        <div className="card" style={{ background: '#FEF3C7', border: '1px solid #FCD34D' }}>
          <h3 style={{ color: '#92400E', marginBottom: '10px' }}>💡 Fare Information</h3>
          <ul style={{ color: '#78350F', fontSize: '14px', lineHeight: '1.8' }}>
            <li>Base fare: <strong>Rs 10</strong> (includes first 3 km)</li>
            <li>Additional: <strong>Rs 2</strong> per 3 km</li>
            <li>Example: 6 km trip = Rs 12 (Rs 10 base + Rs 2 for extra 3 km)</li>
            <li>Example: 10 km trip = Rs 16 (Rs 10 base + Rs 6 for extra 7 km)</li>
          </ul>
        </div>
      </div>

      {/* QR Scanner Modal */}
      {showScanner && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.95)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          padding: '20px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '20px',
            maxWidth: '600px',
            width: '100%',
            maxHeight: '600px',
            position: 'relative'
          }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              marginBottom: '15px',
              paddingBottom: '10px',
              borderBottom: '2px solid #E5E7EB'
            }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: '#111827' }}>
                {activeTrip ? '📤 Scan to Exit' : '📥 Scan to Board'}
              </h3>
              <button 
                onClick={handleCloseScanner}
                style={{
                  background: '#EF4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '10px 20px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  transition: 'background 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.background = '#DC2626'}
                onMouseOut={(e) => e.currentTarget.style.background = '#EF4444'}
              >
                ✕ Close Camera
              </button>
            </div>
            
            <div style={{ marginBottom: '10px' }}>
              <p style={{ 
                color: '#6B7280', 
                fontSize: '13px', 
                textAlign: 'center',
                margin: 0,
                padding: '8px',
                background: '#F3F4F6',
                borderRadius: '6px'
              }}>
                {activeTrip 
                  ? '🎯 Scan the trip QR code to complete your journey'
                  : '🎯 Scan the trip QR code to start your journey'
                }
              </p>
            </div>
            
            <QRScanner onScan={handleScan} />
          </div>
        </div>
      )}
    </div>
  );
};

export default PassengerDashboard;
