import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from './Navigation';
import { 
  MdShoppingCart,
  MdAttachMoney,
  MdGrain,
  MdLocalShipping,
  MdTrendingUp,
  MdArrowForward
} from 'react-icons/md';
import './BuyerDashboard.css';
import api from '../services/api';

function BuyerDashboard({ user, onLogout }) {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, ordersRes] = await Promise.all([
        api.get('/buyer/dashboard/stats'),
        api.get('/buyer/orders')
      ]);
      
      setStats(statsRes.data);
      setRecentOrders(ordersRes.data.orders.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#f59e0b',
      confirmed: '#3b82f6',
      shipped: '#8b5cf6',
      delivered: '#10b981',
      cancelled: '#ef4444'
    };
    return colors[status] || '#6b7280';
  };

  if (loading) {
    return (
      <div className="buyer-dashboard">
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
    <div className="buyer-dashboard">
      <Navigation user={user} onLogout={onLogout} />
      
      <div className="container">
        <div className="page-header">
          <div>
            <h1>Buyer Dashboard</h1>
            <p>Welcome back, {user?.full_name}!</p>
          </div>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-4">
            <div className="stat-card">
              <div className="stat-icon" style={{background: '#dbeafe', color: '#3b82f6'}}>
                <MdShoppingCart />
              </div>
              <div className="stat-content">
                <div className="stat-label">Active Orders</div>
                <div className="stat-value">{stats.active_orders}</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{background: '#d1fae5', color: '#10b981'}}>
                <MdAttachMoney />
              </div>
              <div className="stat-content">
                <div className="stat-label">Total Spent</div>
                <div className="stat-value">₹{stats.total_spent.toLocaleString()}</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{background: '#fef3c7', color: '#f59e0b'}}>
                <MdGrain />
              </div>
              <div className="stat-content">
                <div className="stat-label">Crop Variety</div>
                <div className="stat-value">{stats.crop_variety}</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{background: '#e0e7ff', color: '#6366f1'}}>
                <MdLocalShipping />
              </div>
              <div className="stat-content">
                <div className="stat-label">Delivery Rate</div>
                <div className="stat-value">{stats.delivery_rate}%</div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Quick Actions</h2>
          </div>
          <div className="grid grid-3">
            <div className="action-card" onClick={() => navigate('/marketplace')}>
              <MdShoppingCart className="action-icon" style={{color: '#10b981'}} />
              <div className="action-title">Browse Marketplace</div>
              <div className="action-desc">Find fresh produce from farmers</div>
              <MdArrowForward className="action-arrow" />
            </div>

            <div className="action-card" onClick={() => navigate('/my-orders')}>
              <MdLocalShipping className="action-icon" style={{color: '#3b82f6'}} />
              <div className="action-title">My Orders</div>
              <div className="action-desc">Track your orders and history</div>
              <MdArrowForward className="action-arrow" />
            </div>

            <div className="action-card" onClick={() => navigate('/marketplace')}>
              <MdTrendingUp className="action-icon" style={{color: '#f59e0b'}} />
              <div className="action-title">Best Deals</div>
              <div className="action-desc">View trending and popular items</div>
              <MdArrowForward className="action-arrow" />
            </div>
          </div>
        </div>

        {/* Recent Orders */}
        {recentOrders.length > 0 && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Recent Orders</h2>
              <button 
                className="btn btn-secondary btn-sm"
                onClick={() => navigate('/my-orders')}
              >
                View All
              </button>
            </div>
            <div className="orders-table-container">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Crop</th>
                    <th>Quantity</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>{order.produce?.crop_name || 'N/A'}</td>
                      <td>{order.quantity_kg} kg</td>
                      <td>₹{order.total_price.toLocaleString()}</td>
                      <td>
                        <span 
                          className="status-badge"
                          style={{
                            background: `${getStatusColor(order.status)}20`,
                            color: getStatusColor(order.status)
                          }}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td>{new Date(order.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {recentOrders.length === 0 && (
          <div className="card">
            <div className="empty-state">
              <MdShoppingCart className="empty-icon" />
              <p>No orders yet</p>
              <button 
                className="btn btn-primary"
                onClick={() => navigate('/marketplace')}
              >
                Start Shopping
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default BuyerDashboard;
