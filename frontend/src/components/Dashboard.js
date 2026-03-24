import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboardOverview, getAlerts } from '../services/api';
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
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import './Dashboard.css';

// Stunning mock data for Farmer Dashboard visualizing yield patterns
const mockYieldData = [
  { month: 'Jan', expected: 4000, actual: 4200 },
  { month: 'Feb', expected: 3000, actual: 3100 },
  { month: 'Mar', expected: 2000, actual: 1900 },
  { month: 'Apr', expected: 2780, actual: 2800 },
  { month: 'May', expected: 1890, actual: 2000 },
  { month: 'Jun', expected: 2390, actual: 2400 },
];

const mockCropDistData = [
  { name: 'Wheat', value: 400 },
  { name: 'Rice', value: 300 },
  { name: 'Corn', value: 300 },
  { name: 'Soybeans', value: 200 },
];
const PIE_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'];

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
            <div className="stat-icon" style={{ background: '#dbeafe', color: '#3b82f6' }}>
              <MdLandscape />
            </div>
            <div className="stat-content">
              <div className="stat-label">Total Farms</div>
              <div className="stat-value">{overview?.total_farms || 0}</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#d1fae5', color: '#10b981' }}>
              <GiWheat />
            </div>
            <div className="stat-content">
              <div className="stat-label">Total Area</div>
              <div className="stat-value">{overview?.total_area_hectares || 0} ha</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fef3c7', color: '#f59e0b' }}>
              <MdCrop />
            </div>
            <div className="stat-content">
              <div className="stat-label">Active Crops</div>
              <div className="stat-value">{overview?.active_crops || 0}</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fee2e2', color: '#ef4444' }}>
              <MdWarning />
            </div>
            <div className="stat-content">
              <div className="stat-label">Active Alerts</div>
              <div className="stat-value">{alerts?.length || 0}</div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="charts-grid">
          <div className="chart-card">
            <h3>Expected vs Actual Yield (kg)</h3>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockYieldData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorExpected" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="month" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                  <Area type="monotone" dataKey="expected" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorExpected)" />
                  <Area type="monotone" dataKey="actual" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorActual)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="chart-card">
            <h3>Crop Distribution</h3>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={mockCropDistData}
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {mockCropDistData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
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
              <MdWbSunny className="action-icon" style={{ color: '#f59e0b' }} />
              <div className="action-title">Check Weather</div>
              <div className="action-desc">View current weather and forecasts</div>
              <MdArrowForward className="action-arrow" />
            </div>

            <div className="action-card" onClick={() => navigate('/yield-predictor')}>
              <MdShowChart className="action-icon" style={{ color: '#10b981' }} />
              <div className="action-title">Predict Yield</div>
              <div className="action-desc">AI-powered crop yield predictions</div>
              <MdArrowForward className="action-arrow" />
            </div>

            <div className="action-card" onClick={() => navigate('/disease-detection')}>
              <MdBugReport className="action-icon" style={{ color: '#ef4444' }} />
              <div className="action-title">Detect Disease</div>
              <div className="action-desc">Identify plant diseases from images</div>
              <MdArrowForward className="action-arrow" />
            </div>

            <div className="action-card" onClick={() => navigate('/crop-recommendations')}>
              <MdLightbulb className="action-icon" style={{ color: '#3b82f6' }} />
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
