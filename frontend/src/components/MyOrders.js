import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MdShoppingCart,
  MdCheckCircle,
  MdLocalShipping,
  MdCancel,
  MdRefresh,
  MdVisibility
} from 'react-icons/md';
import './MyOrders.css';
import api, { cancelOrder } from '../services/api';
import { useToast } from './ToastContext';

function MyOrders({ user, onLogout }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('active');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const toast = useToast();

  useEffect(() => {
    fetchOrders();
  }, [activeTab]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await api.get('/buyer/orders', { params: { status: activeTab } });
      setOrders(response.data.orders);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: <MdShoppingCart />,
      confirmed: <MdCheckCircle />,
      shipped: <MdLocalShipping />,
      delivered: <MdCheckCircle />,
      cancelled: <MdCancel />
    };
    return icons[status] || <MdShoppingCart />;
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

  const viewOrderDetails = (order) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  const handleCancelOrder = async (orderId) => {
    const confirmed = await toast.confirm('Are you sure you want to cancel this order?');
    if (!confirmed) return;
    try {
      await cancelOrder(orderId);
      toast.success('Order cancelled successfully.');
      fetchOrders();
    } catch (error) {
      console.error('Error cancelling order:', error);
      toast.error('Failed to cancel order. Please try again.');
    }
  };

  const getOrderSteps = (status) => {
    const steps = ['pending', 'confirmed', 'shipped', 'delivered'];
    const currentIndex = steps.indexOf(status);
    return steps.map((step, index) => ({
      name: step,
      completed: index <= currentIndex,
      active: index === currentIndex
    }));
  };

  return (
    <div className="my-orders-page">

      <div className="container">
        <div className="page-header">
          <h1>My Orders</h1>
          <p>Track and manage your orders</p>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'active' ? 'active' : ''}`}
            onClick={() => setActiveTab('active')}
          >
            Active Orders
          </button>
          <button
            className={`tab ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            Order History
          </button>
        </div>

        {/* Orders List */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              {activeTab === 'active' ? 'Active Orders' : 'Order History'}
            </h2>
            <button className="btn btn-secondary btn-sm" onClick={fetchOrders}>
              <MdRefresh /> Refresh
            </button>
          </div>

          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
            </div>
          ) : orders.length > 0 ? (
            <div className="orders-list">
              {orders.map((order) => (
                <div key={order.id} className="order-item">
                  <div className="order-header">
                    <div className="order-id">Order #{order.id}</div>
                    <div
                      className="order-status"
                      style={{
                        background: `${getStatusColor(order.status)}20`,
                        color: getStatusColor(order.status)
                      }}
                    >
                      {getStatusIcon(order.status)}
                      <span>{order.status}</span>
                    </div>
                  </div>

                  <div className="order-content">
                    <div className="order-info">
                      <h3>{order.produce?.crop_name || 'N/A'}</h3>
                      <p>Farmer: {order.produce?.farmer_name || 'N/A'}</p>
                      <p>Location: {order.produce?.farm_location || 'N/A'}</p>
                    </div>

                    <div className="order-details">
                      <div className="detail-item">
                        <span>Quantity:</span>
                        <strong>{order.quantity_kg} kg</strong>
                      </div>
                      <div className="detail-item">
                        <span>Total:</span>
                        <strong>₹{order.total_price.toLocaleString()}</strong>
                      </div>
                      <div className="detail-item">
                        <span>Date:</span>
                        <strong>{new Date(order.created_at).toLocaleDateString()}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="order-actions">
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => viewOrderDetails(order)}
                    >
                      <MdVisibility /> Track Order
                    </button>
                    {order.status === 'delivered' && (
                      <button className="btn btn-primary btn-sm">
                        <MdRefresh /> Reorder
                      </button>
                    )}
                    {order.status === 'pending' && (
                      <button
                        className="btn btn-sm"
                        style={{ background: '#fee2e2', color: '#dc2626', border: '1px solid #fca5a5' }}
                        onClick={() => handleCancelOrder(order.id)}
                      >
                        <MdCancel /> Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <MdShoppingCart className="empty-icon" />
              <p>No {activeTab} orders</p>
              {activeTab === 'active' && (
                <button
                  className="btn btn-primary"
                  onClick={() => navigate('/marketplace')}
                >
                  Browse Marketplace
                </button>
              )}
            </div>
          )}
        </div>

        {/* Order Tracking Modal */}
        {showModal && selectedOrder && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Order Tracking - #{selectedOrder.id}</h3>
                <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
              </div>

              <div className="modal-body">
                <div className="order-summary-modal">
                  <h4>{selectedOrder.produce?.crop_name}</h4>
                  <p>Farmer: {selectedOrder.produce?.farmer_name}</p>
                  <p>Quantity: {selectedOrder.quantity_kg} kg</p>
                  <p>Total: ₹{selectedOrder.total_price.toLocaleString()}</p>
                </div>

                {/* Order Stepper */}
                <div className="order-stepper">
                  {getOrderSteps(selectedOrder.status).map((step, index) => (
                    <div key={step.name} className="stepper-item">
                      <div className={`stepper-circle ${step.completed ? 'completed' : ''} ${step.active ? 'active' : ''}`}>
                        {step.completed ? <MdCheckCircle /> : index + 1}
                      </div>
                      <div className="stepper-label">{step.name}</div>
                      {index < 3 && (
                        <div className={`stepper-line ${step.completed ? 'completed' : ''}`}></div>
                      )}
                    </div>
                  ))}
                </div>

                {selectedOrder.delivery_location && (
                  <div className="delivery-info">
                    <h4>Delivery Information</h4>
                    <p><strong>Location:</strong> {selectedOrder.delivery_location}</p>
                    {selectedOrder.delivery_date && (
                      <p><strong>Expected Date:</strong> {new Date(selectedOrder.delivery_date).toLocaleDateString()}</p>
                    )}
                    {selectedOrder.special_requirements && (
                      <p><strong>Special Requirements:</strong> {selectedOrder.special_requirements}</p>
                    )}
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

export default MyOrders;
