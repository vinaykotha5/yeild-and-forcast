import { useState, useEffect } from 'react';
import {
  MdPeople,
  MdPerson,
  MdBlock,
  MdCheckCircle,
  MdDelete,
  MdEdit,
  MdSearch,
  MdRefresh,
  MdLandscape,
  MdBarChart,
  MdWarning,
  MdTrendingUp,
  MdLocationOn,
  MdBugReport,
  MdSpeed,
  MdNotifications
} from 'react-icons/md';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import './Admin.css';
import api from '../services/api';
import { useToast } from './ToastContext';

function Admin({ user, onLogout }) {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [activities, setActivities] = useState([]);
  const [registrationData, setRegistrationData] = useState([]);
  const toast = useToast();

  useEffect(() => {
    fetchAdminData();
    generateMockData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users')
      ]);

      setStats(statsRes.data);
      setUsers(usersRes.data.users);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateMockData = () => {
    // Mock activity feed
    const mockActivities = [
      { id: 1, user: 'John Farmer', action: 'Created new farm', time: '2 minutes ago', type: 'farm' },
      { id: 2, user: 'Sarah Agronomist', action: 'Detected disease on crop', time: '15 minutes ago', type: 'disease' },
      { id: 3, user: 'Mike Producer', action: 'Predicted yield for wheat', time: '1 hour ago', type: 'yield' },
      { id: 4, user: 'Lisa Farmer', action: 'Checked weather forecast', time: '2 hours ago', type: 'weather' },
      { id: 5, user: 'Tom Agronomist', action: 'Updated farm location', time: '3 hours ago', type: 'farm' },
    ];
    setActivities(mockActivities);

    // Mock registration data for chart
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const mockRegData = months.map((month, index) => ({
      month,
      users: Math.floor(Math.random() * 50) + 20 + (index * 5)
    }));
    setRegistrationData(mockRegData);
  };

  const handleSearch = async () => {
    try {
      const response = await api.get(`/admin/users?search=${search}`);
      setUsers(response.data.users);
    } catch (error) {
      console.error('Error searching users:', error);
    }
  };

  const handleToggleStatus = async (userId) => {
    try {
      await api.post(`/admin/users/${userId}/toggle-status`);
      toast.success('User status updated.');
      fetchAdminData();
    } catch (error) {
      console.error('Error toggling user status:', error);
      toast.error(error.response?.data?.error || 'Failed to update user status');
    }
  };

  const handleDeleteUser = async (userId) => {
    const confirmed = await toast.confirm('Are you sure you want to delete this user? This action cannot be undone.');
    if (!confirmed) return;

    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success('User deleted successfully.');
      fetchAdminData();
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error(error.response?.data?.error || 'Failed to delete user');
    }
  };

  const viewUserDetails = async (userId) => {
    try {
      const response = await api.get(`/admin/users/${userId}`);
      setSelectedUser(response.data.user);
      setShowModal(true);
    } catch (error) {
      console.error('Error fetching user details:', error);
    }
  };

  const getMaxRegistrations = () => {
    return Math.max(...registrationData.map(d => d.users), 1);
  };

  if (loading) {
    return (
      <div className="admin-page">
        <div className="container">
          <div className="loading">
            <div className="spinner"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">

      <div className="container">
        <div className="page-header">
          <h1>Admin Dashboard</h1>
          <p>System overview, user management, and analytics</p>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-4">
            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#dbeafe', color: '#3b82f6' }}>
                <MdPeople />
              </div>
              <div className="stat-content">
                <div className="stat-label">Total Users</div>
                <div className="stat-value">{stats.total_users}</div>
                <div className="stat-trend">
                  <MdTrendingUp /> +12% this month
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#d1fae5', color: '#10b981' }}>
                <MdCheckCircle />
              </div>
              <div className="stat-content">
                <div className="stat-label">Active Users</div>
                <div className="stat-value">{stats.active_users}</div>
                <div className="stat-trend">
                  <MdTrendingUp /> {Math.round((stats.active_users / stats.total_users) * 100)}% active
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#fef3c7', color: '#f59e0b' }}>
                <MdLandscape />
              </div>
              <div className="stat-content">
                <div className="stat-label">Total Farms</div>
                <div className="stat-value">{stats.total_farms}</div>
                <div className="stat-trend">
                  <MdTrendingUp /> {(stats.total_farms / stats.total_users).toFixed(1)} per user
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#fee2e2', color: '#ef4444' }}>
                <MdWarning />
              </div>
              <div className="stat-content">
                <div className="stat-label">Active Alerts</div>
                <div className="stat-value">24</div>
                <div className="stat-trend">
                  <MdWarning /> 8 high priority
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Charts and Analytics Row */}
        <div className="grid grid-2">
          {/* User Registration Chart */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">User Registration Trend</h2>
              <span className="chart-period">Last 6 Months</span>
            </div>
            <div className="chart-container" style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={registrationData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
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
                  <Area type="monotone" dataKey="users" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorUsers)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* User Distribution */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">User Distribution</h2>
            </div>
            <div className="distribution-chart">
              {stats && stats.users_by_type && (
                <>
                  <div className="distribution-item">
                    <div className="distribution-bar">
                      <div
                        className="distribution-fill farmer"
                        style={{ width: `${(stats.users_by_type.farmer / stats.total_users) * 100}%` }}
                      ></div>
                    </div>
                    <div className="distribution-label">
                      <span className="distribution-name">Farmers</span>
                      <span className="distribution-value">{stats.users_by_type.farmer || 0}</span>
                    </div>
                  </div>
                  <div className="distribution-item">
                    <div className="distribution-bar">
                      <div
                        className="distribution-fill agronomist"
                        style={{ width: `${(stats.users_by_type.agronomist / stats.total_users) * 100}%` }}
                      ></div>
                    </div>
                    <div className="distribution-label">
                      <span className="distribution-name">Agronomists</span>
                      <span className="distribution-value">{stats.users_by_type.agronomist || 0}</span>
                    </div>
                  </div>
                  <div className="distribution-item">
                    <div className="distribution-bar">
                      <div
                        className="distribution-fill admin"
                        style={{ width: `${(stats.users_by_type.admin / stats.total_users) * 100}%` }}
                      ></div>
                    </div>
                    <div className="distribution-label">
                      <span className="distribution-name">Admins</span>
                      <span className="distribution-value">{stats.users_by_type.admin || 0}</span>
                    </div>
                  </div>
                  <div className="distribution-item">
                    <div className="distribution-bar">
                      <div
                        className="distribution-fill buyer"
                        style={{ width: `${((stats.users_by_type.buyer || 0) / stats.total_users) * 100}%` }}
                      ></div>
                    </div>
                    <div className="distribution-label">
                      <span className="distribution-name">Buyers</span>
                      <span className="distribution-value">{stats.users_by_type.buyer || 0}</span>
                    </div>
                  </div>
                  <div className="distribution-item">
                    <div className="distribution-bar">
                      <div
                        className="distribution-fill officer"
                        style={{ width: `${((stats.users_by_type.officer || 0) / stats.total_users) * 100}%` }}
                      ></div>
                    </div>
                    <div className="distribution-label">
                      <span className="distribution-name">Officers</span>
                      <span className="distribution-value">{stats.users_by_type.officer || 0}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Activity Feed and System Health */}
        <div className="grid grid-2">
          {/* Live Activity Feed */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <MdNotifications /> Live Activity Feed
              </h2>
              <button className="btn-icon" onClick={generateMockData}>
                <MdRefresh />
              </button>
            </div>
            <div className="activity-feed">
              {activities.map((activity) => (
                <div key={activity.id} className="activity-item">
                  <div className={`activity-icon ${activity.type}`}>
                    {activity.type === 'farm' && <MdLandscape />}
                    {activity.type === 'disease' && <MdBugReport />}
                    {activity.type === 'yield' && <MdBarChart />}
                    {activity.type === 'weather' && <MdSpeed />}
                  </div>
                  <div className="activity-content">
                    <div className="activity-text">
                      <strong>{activity.user}</strong> {activity.action}
                    </div>
                    <div className="activity-time">{activity.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* System Health & Geographic Coverage */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <MdSpeed /> System Health
              </h2>
            </div>
            <div className="health-metrics">
              <div className="health-item">
                <div className="health-label">API Response Time</div>
                <div className="health-bar">
                  <div className="health-fill good" style={{ width: '85%' }}></div>
                </div>
                <div className="health-value">125ms</div>
              </div>
              <div className="health-item">
                <div className="health-label">Database Performance</div>
                <div className="health-bar">
                  <div className="health-fill good" style={{ width: '92%' }}></div>
                </div>
                <div className="health-value">Excellent</div>
              </div>
              <div className="health-item">
                <div className="health-label">ML Model Accuracy</div>
                <div className="health-bar">
                  <div className="health-fill good" style={{ width: '88%' }}></div>
                </div>
                <div className="health-value">88%</div>
              </div>
            </div>

            <div className="geographic-section">
              <h3>
                <MdLocationOn /> Geographic Coverage
              </h3>
              <div className="coverage-map">
                <div className="map-placeholder">
                  <MdLocationOn className="map-icon" />
                  <p>50+ Cities Across India</p>
                  <div className="coverage-stats">
                    <span>Mumbai • Delhi • Bangalore</span>
                    <span>Chennai • Pune • Hyderabad</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Disease Report Trends */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <MdBugReport /> Disease Detection Trends
            </h2>
            <span className="chart-period">Last 30 Days</span>
          </div>
          <div className="disease-trends">
            <div className="trend-item">
              <div className="trend-header">
                <span className="trend-name">Leaf Blight</span>
                <span className="trend-count">45 cases</span>
              </div>
              <div className="trend-bar">
                <div className="trend-fill high" style={{ width: '75%' }}></div>
              </div>
            </div>
            <div className="trend-item">
              <div className="trend-header">
                <span className="trend-name">Powdery Mildew</span>
                <span className="trend-count">32 cases</span>
              </div>
              <div className="trend-bar">
                <div className="trend-fill medium" style={{ width: '55%' }}></div>
              </div>
            </div>
            <div className="trend-item">
              <div className="trend-header">
                <span className="trend-name">Root Rot</span>
                <span className="trend-count">18 cases</span>
              </div>
              <div className="trend-bar">
                <div className="trend-fill low" style={{ width: '30%' }}></div>
              </div>
            </div>
            <div className="trend-item">
              <div className="trend-header">
                <span className="trend-name">Bacterial Wilt</span>
                <span className="trend-count">12 cases</span>
              </div>
              <div className="trend-bar">
                <div className="trend-fill low" style={{ width: '20%' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Users Management */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">User Management</h2>
            <button className="btn btn-secondary btn-sm" onClick={fetchAdminData}>
              <MdRefresh /> Refresh
            </button>
          </div>

          {/* Search */}
          <div className="search-bar">
            <div className="search-input-group">
              <MdSearch className="search-icon" />
              <input
                type="text"
                className="form-input"
                placeholder="Search users by name, email, or username..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <button className="btn btn-primary" onClick={handleSearch}>
              Search
            </button>
          </div>

          {/* Users Table */}
          <div className="table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Type</th>
                  <th>Farms</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="user-cell">
                        <div className="user-avatar-small">
                          <MdPerson />
                        </div>
                        <div>
                          <div className="user-name-small">{u.full_name}</div>
                          <div className="user-username">{u.username}</div>
                        </div>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge badge-${u.user_type}`}>
                        {u.user_type}
                      </span>
                    </td>
                    <td>{u.farms_count}</td>
                    <td>
                      <span className={`status-badge ${u.is_active ? 'active' : 'inactive'}`}>
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>{new Date(u.created_at).toLocaleDateString()}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-icon"
                          onClick={() => viewUserDetails(u.id)}
                          title="View Details"
                        >
                          <MdEdit />
                        </button>
                        <button
                          className="btn-icon"
                          onClick={() => handleToggleStatus(u.id)}
                          title={u.is_active ? 'Deactivate' : 'Activate'}
                        >
                          {u.is_active ? <MdBlock /> : <MdCheckCircle />}
                        </button>
                        <button
                          className="btn-icon btn-danger"
                          onClick={() => handleDeleteUser(u.id)}
                          title="Delete User"
                        >
                          <MdDelete />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* User Details Modal */}
        {showModal && selectedUser && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>User Details</h3>
                <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
              </div>
              <div className="modal-body">
                <div className="user-details-grid">
                  <div className="detail-item">
                    <label>Full Name:</label>
                    <span>{selectedUser.full_name}</span>
                  </div>
                  <div className="detail-item">
                    <label>Email:</label>
                    <span>{selectedUser.email}</span>
                  </div>
                  <div className="detail-item">
                    <label>Phone:</label>
                    <span>{selectedUser.phone || 'N/A'}</span>
                  </div>
                  <div className="detail-item">
                    <label>User Type:</label>
                    <span>{selectedUser.user_type}</span>
                  </div>
                  <div className="detail-item">
                    <label>Location:</label>
                    <span>{selectedUser.location || 'N/A'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Total Area:</label>
                    <span>{selectedUser.total_area} hectares</span>
                  </div>
                </div>

                {selectedUser.farms && selectedUser.farms.length > 0 && (
                  <div className="farms-section">
                    <h4>Farms ({selectedUser.farms.length})</h4>
                    <div className="farms-list">
                      {selectedUser.farms.map((farm) => (
                        <div key={farm.id} className="farm-item">
                          <div className="farm-name">{farm.name}</div>
                          <div className="farm-details">
                            {farm.location} • {farm.area_hectares} ha • {farm.soil_type}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Admin;
