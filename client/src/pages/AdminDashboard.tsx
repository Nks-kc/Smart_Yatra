import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useUser } from '../context/UserContext';
import { routeService, busStopService } from '../services/api';
import { motion } from 'framer-motion';
import MapComponent from '../components/MapComponent';
import './Dashboard.css';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const { userLocation } = useUser();
  const [stats, setStats] = useState({
    totalUsers: 156,
    totalDrivers: 45,
    totalPassengers: 111,
    activeTrips: 23,
    totalRoutes: 0,
    totalBusStops: 0
  });
  const [routes, setRoutes] = useState<any[]>([]);
  const [busStops, setBusStops] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddRoute, setShowAddRoute] = useState(false);
  const [showAddStop, setShowAddStop] = useState(false);
  const [loading, setLoading] = useState(false);
  const [newRoute, setNewRoute] = useState({ name: '', startPoint: '', endPoint: '', distance: '' });
  const [newStop, setNewStop] = useState({ name: '', latitude: '', longitude: '' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [routesResponse, busStopsResponse] = await Promise.all([
        routeService.getAllRoutes(),
        busStopService.getAllBusStops()
      ]);
      
      if (routesResponse.data.data) {
        setRoutes(routesResponse.data.data);
        setStats(prev => ({ ...prev, totalRoutes: routesResponse.data.data.length }));
      }
      
      if (busStopsResponse.data.data) {
        setBusStops(busStopsResponse.data.data);
        setStats(prev => ({ ...prev, totalBusStops: busStopsResponse.data.data.length }));
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handleAddRoute = async () => {
    if (!newRoute.name || !newRoute.startPoint || !newRoute.endPoint) {
      alert('Please fill all required fields (Name, Start Point, End Point)');
      return;
    }

    setLoading(true);
    try {
      const routeData = {
        name: newRoute.name,
        startPoint: newRoute.startPoint,
        endPoint: newRoute.endPoint,
        distance: parseFloat(newRoute.distance) || 0,
        stops: []
      };

      await routeService.createRoute(routeData);
      setShowAddRoute(false);
      setNewRoute({ name: '', startPoint: '', endPoint: '', distance: '' });
      loadData();
      alert('✅ Route added successfully!');
    } catch (error: any) {
      console.error('Failed to add route:', error);
      alert('❌ Failed to add route: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleAddStop = async () => {
    if (!newStop.name || !newStop.latitude || !newStop.longitude) {
      alert('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      const stopData = {
        name: newStop.name,
        location: {
          latitude: parseFloat(newStop.latitude),
          longitude: parseFloat(newStop.longitude)
        }
      };

      await busStopService.createBusStop(stopData);
      setShowAddStop(false);
      setNewStop({ name: '', latitude: '', longitude: '' });
      loadData();
      alert('✅ Bus stop added successfully!');
    } catch (error: any) {
      console.error('Failed to add bus stop:', error);
      alert('❌ Failed to add bus stop: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRoute = async (routeId: string) => {
    if (!confirm('Are you sure you want to delete this route?')) return;

    setLoading(true);
    try {
      await routeService.deleteRoute(routeId);
      loadData();
      alert('✅ Route deleted successfully!');
    } catch (error: any) {
      console.error('Failed to delete route:', error);
      alert('❌ Failed to delete route: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStop = async (stopId: string) => {
    if (!confirm('Are you sure you want to delete this bus stop?')) return;

    setLoading(true);
    try {
      await busStopService.deleteBusStop(stopId);
      loadData();
      alert('✅ Bus stop deleted successfully!');
    } catch (error: any) {
      console.error('Failed to delete stop:', error);
      alert('❌ Failed to delete bus stop: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon, color }: any) => (
    <motion.div 
      className="stat-card"
      style={{ borderLeftColor: color }}
      whileHover={{ y: -5 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="stat-content">
        <div className="stat-header">
          <h3>{title}</h3>
          <span className="stat-icon" style={{ color }}>{icon}</span>
        </div>
        <p className="stat-value">{value}</p>
      </div>
    </motion.div>
  );

  return (
    <div className="dashboard admin-dashboard">
      {/* Header */}
      <header className="dashboard-header" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
        <div className="container">
          <div className="header-content">
            <div>
              <h1>⚙️ Admin Dashboard</h1>
              <p>Welcome back, {user?.username}</p>
            </div>
            <button onClick={logout} className="btn btn-outline" style={{ color: 'white', borderColor: 'white' }}>
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="dashboard-tabs">
        <div className="container">
          <div className="tabs">
            <button 
              className={activeTab === 'overview' ? 'active' : ''}
              onClick={() => setActiveTab('overview')}
            >
              📊 Overview
            </button>
            <button 
              className={activeTab === 'routes' ? 'active' : ''}
              onClick={() => setActiveTab('routes')}
            >
              🗺️ Routes
            </button>
            <button 
              className={activeTab === 'stops' ? 'active' : ''}
              onClick={() => setActiveTab('stops')}
            >
              📍 Bus Stops
            </button>
            <button 
              className={activeTab === 'monitoring' ? 'active' : ''}
              onClick={() => setActiveTab('monitoring')}
            >
              🚌 Live Monitoring
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="dashboard-content container">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            <div className="stats-grid">
              <StatCard title="Total Users" value={stats.totalUsers} icon="👥" color="#0E7AFE" />
              <StatCard title="Drivers" value={stats.totalDrivers} icon="🚗" color="#10B981" />
              <StatCard title="Passengers" value={stats.totalPassengers} icon="🚶" color="#667eea" />
              <StatCard title="Active Trips" value={stats.activeTrips} icon="🚌" color="#F59E0B" />
              <StatCard title="Routes" value={stats.totalRoutes} icon="🗺️" color="#14B8A6" />
              <StatCard title="Bus Stops" value={stats.totalBusStops} icon="📍" color="#EC4899" />
            </div>

            <div className="quick-actions">
              <h2>Quick Actions</h2>
              <div className="action-grid">
                <motion.button 
                  className="action-btn" 
                  whileHover={{ scale: 1.05 }}
                  onClick={() => setActiveTab('routes')}
                >
                  <span>➕</span>
                  <span>Add Route</span>
                </motion.button>
                <motion.button 
                  className="action-btn" 
                  whileHover={{ scale: 1.05 }}
                  onClick={() => setActiveTab('stops')}
                >
                  <span>📍</span>
                  <span>Add Bus Stop</span>
                </motion.button>
                <motion.button 
                  className="action-btn" 
                  whileHover={{ scale: 1.05 }}
                  onClick={() => setActiveTab('monitoring')}
                >
                  <span>🗺️</span>
                  <span>View Live Map</span>
                </motion.button>
                <motion.button className="action-btn" whileHover={{ scale: 1.05 }}>
                  <span>📊</span>
                  <span>View Reports</span>
                </motion.button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'routes' && (
          <div className="routes-tab">
            <div className="card">
              <div className="card-header">
                <h2>Routes Management</h2>
                <button 
                  className="btn btn-primary"
                  onClick={() => setShowAddRoute(!showAddRoute)}
                  disabled={loading}
                >
                  {showAddRoute ? 'Cancel' : '➕ Add New Route'}
                </button>
              </div>

              {showAddRoute && (
                <div style={{ background: '#F9FAFB', padding: '20px', borderRadius: '8px', marginTop: '20px' }}>
                  <h3 style={{ marginBottom: '15px' }}>Add New Route</h3>
                  <div style={{ display: 'grid', gap: '15px' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Route Name *</label>
                      <input
                        type="text"
                        placeholder="e.g., Ring Road - Kalanki to Koteshwor"
                        className="input-field"
                        value={newRoute.name}
                        onChange={(e) => setNewRoute({ ...newRoute, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Start Point *</label>
                      <input
                        type="text"
                        placeholder="e.g., Maitighar"
                        className="input-field"
                        value={newRoute.startPoint}
                        onChange={(e) => setNewRoute({ ...newRoute, startPoint: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>End Point *</label>
                      <input
                        type="text"
                        placeholder="e.g., Dhulikhel"
                        className="input-field"
                        value={newRoute.endPoint}
                        onChange={(e) => setNewRoute({ ...newRoute, endPoint: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Distance (km)</label>
                      <input
                        type="number"
                        step="0.1"
                        placeholder="e.g., 15.5"
                        className="input-field"
                        value={newRoute.distance}
                        onChange={(e) => setNewRoute({ ...newRoute, distance: e.target.value })}
                      />
                    </div>
                    <button 
                      className="btn btn-primary" 
                      onClick={handleAddRoute}
                      disabled={loading}
                    >
                      {loading ? 'Adding...' : '✅ Save Route'}
                    </button>
                  </div>
                </div>
              )}

              <div className="routes-list" style={{ marginTop: '20px' }}>
                {routes.map((route) => (
                  <div key={route.routeId || route._id} className="route-item card">
                    <div>
                      <h3>{route.name}</h3>
                      <p className="text-muted">
                        {route.startPoint} → {route.endPoint}
                      </p>
                      {route.distance > 0 && (
                        <p className="text-muted" style={{ fontSize: '12px' }}>
                          Distance: {route.distance} km
                        </p>
                      )}
                    </div>
                    <div className="route-actions">
                      <button 
                        className="btn btn-sm" 
                        style={{ background: '#EF4444', color: 'white' }}
                        onClick={() => handleDeleteRoute(route._id)}
                        disabled={loading}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
                {routes.length === 0 && (
                  <p className="text-center text-muted">No routes found. Add your first route!</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'stops' && (
          <div className="stops-tab">
            <div className="card">
              <div className="card-header">
                <h2>Bus Stops Management</h2>
                <button 
                  className="btn btn-primary"
                  onClick={() => setShowAddStop(!showAddStop)}
                  disabled={loading}
                >
                  {showAddStop ? 'Cancel' : '➕ Add New Stop'}
                </button>
              </div>

              {showAddStop && (
                <div style={{ background: '#F9FAFB', padding: '20px', borderRadius: '8px', marginTop: '20px' }}>
                  <h3 style={{ marginBottom: '15px' }}>Add New Bus Stop</h3>
                  <div style={{ display: 'grid', gap: '15px' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Stop Name *</label>
                      <input
                        type="text"
                        placeholder="e.g., Maitighar"
                        className="input-field"
                        value={newStop.name}
                        onChange={(e) => setNewStop({ ...newStop, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Latitude *</label>
                      <input
                        type="number"
                        step="0.000001"
                        placeholder="e.g., 27.7000"
                        className="input-field"
                        value={newStop.latitude}
                        onChange={(e) => setNewStop({ ...newStop, latitude: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Longitude *</label>
                      <input
                        type="number"
                        step="0.000001"
                        placeholder="e.g., 85.3200"
                        className="input-field"
                        value={newStop.longitude}
                        onChange={(e) => setNewStop({ ...newStop, longitude: e.target.value })}
                      />
                    </div>
                    <button 
                      className="btn btn-primary" 
                      onClick={handleAddStop}
                      disabled={loading}
                    >
                      {loading ? 'Adding...' : '✅ Save Bus Stop'}
                    </button>
                  </div>
                </div>
              )}

              <div className="routes-list" style={{ marginTop: '20px' }}>
                {busStops.map((stop) => (
                  <div key={stop._id} className="route-item card">
                    <div>
                      <h3>{stop.name}</h3>
                      <p className="text-muted" style={{ fontSize: '12px' }}>
                        📍 Location: {stop.location?.latitude?.toFixed(4)}, {stop.location?.longitude?.toFixed(4)}
                      </p>
                    </div>
                    <div className="route-actions">
                      <button 
                        className="btn btn-sm" 
                        style={{ background: '#EF4444', color: 'white' }}
                        onClick={() => handleDeleteStop(stop._id)}
                        disabled={loading}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
                {busStops.length === 0 && (
                  <p className="text-center text-muted">No bus stops found. Add your first stop!</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'monitoring' && (
          <div className="monitoring-tab">
            <div className="card">
              <h2>Live Bus Monitoring</h2>
              <p style={{ color: '#6B7280', marginBottom: '20px' }}>
                Monitor all active buses and trips in real-time
              </p>
              {userLocation ? (
                <MapComponent 
                  center={userLocation} 
                  height="500px"
                  zoom={12}
                  markers={busStops.map(stop => ({
                    location: stop.location || { latitude: userLocation.latitude, longitude: userLocation.longitude },
                    label: stop.name,
                    color: '#EC4899'
                  }))}
                />
              ) : (
                <div style={{ 
                  background: '#F3F4F6', 
                  height: '500px', 
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#6B7280'
                }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '48px' }}>🗺️</div>
                    <p>Loading map...</p>
                  </div>
                </div>
              )}

              <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                <div style={{ background: '#FEF3C7', padding: '15px', borderRadius: '8px' }}>
                  <div style={{ fontSize: '24px', fontWeight: '600', color: '#92400E' }}>
                    {stats.activeTrips}
                  </div>
                  <div style={{ fontSize: '14px', color: '#78350F' }}>Active Trips</div>
                </div>
                <div style={{ background: '#D1FAE5', padding: '15px', borderRadius: '8px' }}>
                  <div style={{ fontSize: '24px', fontWeight: '600', color: '#065F46' }}>
                    {stats.totalDrivers}
                  </div>
                  <div style={{ fontSize: '14px', color: '#047857' }}>Online Drivers</div>
                </div>
                <div style={{ background: '#DBEAFE', padding: '15px', borderRadius: '8px' }}>
                  <div style={{ fontSize: '24px', fontWeight: '600', color: '#1E3A8A' }}>
                    {stats.totalRoutes}
                  </div>
                  <div style={{ fontSize: '14px', color: '#1E40AF' }}>Active Routes</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
