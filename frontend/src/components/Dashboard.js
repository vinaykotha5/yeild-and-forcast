import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboardOverview, getAlerts } from '../services/api';
import Navigation from './Navigation';
import { 
  MdLandscape, 
  MdCrop, 
  MdWarning,
  MdWbSunny,
  MdShowChart,
  MdBugReport,
  MdLightbulb,
  MdArrowForward
} from 'react-icons/md';
import { GiWheat } from 'react-icons/gi';
import './Dashboard.css';

function Dashboard({ user, onLogout }) {
  const [overview, setOverview] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [overviewRes, alertsRes] = await Promise.all([
        getDashboardOverview(),
        getAlerts()
      ]);
      
      setOverview(overviewRes.data.overview);
      setAlerts(alertsRes.data.alerts);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAlertIcon = (severity) => {
    return <MdWarning />;
  };

  if (loading) {
    return (
      <div className="dashboard">
        <Navigation user={user} onLogout={onLogout} />
        <div className="container">
          <div className="loading">
            <div className="spinner"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <Navigation user={user} onLogout={onLogout} />
      
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back, {user?.full_name}!</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-4">
          <div className="stat-card">
            <div className="stat-icon" style={{background: '#dbeafe', color: '#3b82f6'}}>
              <MdLandscape />
            </div>
            <div className="stat-content">
              <div className="stat-label">Total Farms</div>
              <div className="stat-value">{overview?.total_farms || 0}</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{background: '#d1fae5', color: '#10b981'}}>
              <GiWheat />
            </div>
            <div className="stat-content">
              <div className="stat-label">Total Area</div>
              <div className="stat-value">{overview?.total_area_hectares || 0} ha</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{background: '#fef3c7', color: '#f59e0b'}}>
              <MdCrop />
            </div>
            <div className="stat-content">
              <div className="stat-label">Active Crops</div>
              <div className="stat-value">{overview?.active_crops || 0}</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{background: '#fee2e2', color: '#ef4444'}}>
              <MdWarning />
            </div>
            <div className="stat-content">
              <div className="stat-label">Active Alerts</div>
              <div className="stat-value">{alerts?.length || 0}</div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Quick Actions</h2>
          </div>
          <div className="grid grid-4">
            <div className="action-card" onClick={() => navigate('/weather')}>
              <MdWbSunny className="action-icon" style={{color: '#f59e0b'}} />
              <div className="action-title">Check Weather</div>
              <div className="action-desc">View current weather and forecasts</div>
              <MdArrowForward className="action-arrow" />
            </div>

            <div className="action-card" onClick={() => navigate('/yield-predictor')}>
              <MdShowChart className="action-icon" style={{color: '#10b981'}} />
              <div className="action-title">Predict Yield</div>
              <div className="action-desc">AI-powered crop yield predictions</div>
              <MdArrowForward className="action-arrow" />
            </div>

            <div className="action-card" onClick={() => navigate('/disease-detection')}>
              <MdBugReport className="action-icon" style={{color: '#ef4444'}} />
              <div className="action-title">Detect Disease</div>
              <div className="action-desc">Identify plant diseases from images</div>
              <MdArrowForward className="action-arrow" />
            </div>

            <div className="action-card" onClick={() => navigate('/crop-recommendations')}>
              <MdLightbulb className="action-icon" style={{color: '#3b82f6'}} />
              <div className="action-title">Get Recommendations</div>
              <div className="action-desc">Smart farming advice and tips</div>
              <MdArrowForward className="action-arrow" />
            </div>
          </div>
        </div>

        {/* Recent Alerts */}
        {alerts && alerts.length > 0 && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Recent Alerts</h2>
            </div>
            <div className="alerts-list">
              {alerts.slice(0, 5).map((alert, index) => (
                <div key={index} className={`alert-item alert-${alert.severity}`}>
                  <div className="alert-icon">
                    {getAlertIcon(alert.severity)}
                  </div>
                  <div className="alert-content">
                    <div className="alert-title">{alert.title}</div>
                    <div className="alert-message">{alert.message}</div>
                    <div className="alert-date">{new Date(alert.created_at).toLocaleDateString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
