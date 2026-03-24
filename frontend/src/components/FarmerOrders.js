import React, { useState, useEffect, useCallback } from 'react';
import { getFarmerOrders, updateOrderStatus, getFarmerStats } from '../services/api';
import {
    MdLocalShipping, MdCheckCircle, MdCancel, MdPending,
    MdFilterList, MdArrowForward, MdPhone, MdReceipt
} from 'react-icons/md';
import './FarmerOrders.css';

const STATUS_CONFIG = {
    pending: { label: 'Pending', color: '#f59e0b', icon: <MdPending />, bg: '#fef3c7' },
    confirmed: { label: 'Confirmed', color: '#3b82f6', icon: <MdCheckCircle />, bg: '#dbeafe' },
    shipped: { label: 'Shipped', color: '#8b5cf6', icon: <MdLocalShipping />, bg: '#ede9fe' },
    delivered: { label: 'Delivered', color: '#10b981', icon: <MdCheckCircle />, bg: '#d1fae5' },
    cancelled: { label: 'Cancelled', color: '#ef4444', icon: <MdCancel />, bg: '#fee2e2' }
};

function FarmerOrders({ user, onLogout }) {
    const [orders, setOrders] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [updatingId, setUpdatingId] = useState(null);

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const [ordersRes, statsRes] = await Promise.all([
                getFarmerOrders(filter || undefined),
                getFarmerStats()
            ]);
            setOrders(ordersRes.data.orders || []);
            setStats(statsRes.data.stats || null);
        } catch (err) {
            console.error('Error:', err);
            setError('Failed to load orders');
        } finally {
            setLoading(false);
        }
    }, [filter]);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleStatusUpdate = async (orderId, newStatus) => {
        setUpdatingId(orderId);
        setError('');
        try {
            await updateOrderStatus(orderId, newStatus);
            setSuccess(`Order #${orderId} → ${STATUS_CONFIG[newStatus].label}`);
            fetchData();
            setTimeout(() => setSuccess(''), 4000);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to update status');
        } finally {
            setUpdatingId(null);
        }
    };

    const getNextActions = (status) => {
        const transitions = {
            pending: ['confirmed', 'cancelled'],
            confirmed: ['shipped', 'cancelled'],
            shipped: ['delivered'],
            delivered: [],
            cancelled: []
        };
        return transitions[status] || [];
    };

    if (loading) {
        return (
            <div className="farmer-orders">
                <div className="container"><div className="loading"><div className="spinner"></div></div></div>
            </div>
        );
    }

    return (
        <div className="farmer-orders">
            <div className="container">
                {/* Header */}
                <div className="fo-header">
                    <div>
                        <h1><MdReceipt className="fo-header-icon" /> Incoming Orders</h1>
                        <p>Manage orders from buyers for your produce</p>
                    </div>
                </div>

                {success && <div className="fo-banner fo-banner-success">{success}</div>}
                {error && <div className="fo-banner fo-banner-error">{error}</div>}

                {/* Stats */}
                {stats && (
                    <div className="fo-stats">
                        <div className="fo-stat">
                            <span className="fo-stat-value">{stats.pending_orders}</span>
                            <span className="fo-stat-label">⏳ Pending</span>
                        </div>
                        <div className="fo-stat">
                            <span className="fo-stat-value">{stats.active_orders}</span>
                            <span className="fo-stat-label">📦 Active</span>
                        </div>
                        <div className="fo-stat">
                            <span className="fo-stat-value">{stats.completed_orders}</span>
                            <span className="fo-stat-label">✅ Completed</span>
                        </div>
                        <div className="fo-stat fo-stat-revenue">
                            <span className="fo-stat-value">₹{stats.total_revenue?.toLocaleString()}</span>
                            <span className="fo-stat-label">💰 Revenue</span>
                        </div>
                    </div>
                )}

                {/* Filter */}
                <div className="fo-filter-bar">
                    <MdFilterList />
                    <select value={filter} onChange={e => setFilter(e.target.value)}>
                        <option value="">All Orders</option>
                        <option value="active">Active (Pending + Confirmed + Shipped)</option>
                        <option value="completed">Completed (Delivered + Cancelled)</option>
                        <option value="pending">Pending Only</option>
                        <option value="confirmed">Confirmed Only</option>
                        <option value="shipped">Shipped Only</option>
                        <option value="delivered">Delivered Only</option>
                        <option value="cancelled">Cancelled Only</option>
                    </select>
                </div>

                {/* Orders */}
                {orders.length === 0 ? (
                    <div className="fo-empty">
                        <MdReceipt style={{ fontSize: 64, color: '#9ca3af' }} />
                        <h2>No Orders Yet</h2>
                        <p>Orders from buyers will appear here once they purchase your produce.</p>
                    </div>
                ) : (
                    <div className="fo-list">
                        {orders.map(order => {
                            const statusCfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
                            const actions = getNextActions(order.status);
                            return (
                                <div key={order.id} className="fo-order-card">
                                    <div className="fo-order-header">
                                        <div className="fo-order-id">
                                            <span>Order #{order.id}</span>
                                            <span className="fo-status-badge" style={{
                                                background: statusCfg.bg,
                                                color: statusCfg.color
                                            }}>
                                                {statusCfg.icon} {statusCfg.label}
                                            </span>
                                        </div>
                                        <span className="fo-order-date">{new Date(order.created_at).toLocaleDateString()}</span>
                                    </div>

                                    <div className="fo-order-body">
                                        <div className="fo-order-details">
                                            <div className="fo-detail-group">
                                                <h4>Product</h4>
                                                <p className="fo-product-name">{order.produce?.crop_name || 'N/A'}</p>
                                                <p className="fo-product-meta">{order.quantity_kg} kg × ₹{order.produce?.price_per_kg}/kg</p>
                                            </div>
                                            <div className="fo-detail-group">
                                                <h4>Buyer</h4>
                                                <p>{order.buyer_name || 'Unknown'}</p>
                                                {order.buyer_phone && (
                                                    <p className="fo-buyer-phone"><MdPhone /> {order.buyer_phone}</p>
                                                )}
                                            </div>
                                            <div className="fo-detail-group">
                                                <h4>Delivery</h4>
                                                <p>{order.delivery_location || 'Not specified'}</p>
                                                {order.delivery_date && <p>By: {new Date(order.delivery_date).toLocaleDateString()}</p>}
                                            </div>
                                            <div className="fo-detail-group fo-total">
                                                <h4>Total</h4>
                                                <p className="fo-total-price">₹{order.total_price?.toLocaleString()}</p>
                                            </div>
                                        </div>

                                        {order.special_requirements && (
                                            <div className="fo-special">
                                                <strong>Note:</strong> {order.special_requirements}
                                            </div>
                                        )}
                                    </div>

                                    {actions.length > 0 && (
                                        <div className="fo-order-actions">
                                            {actions.map(action => {
                                                const actionCfg = STATUS_CONFIG[action];
                                                return (
                                                    <button
                                                        key={action}
                                                        className={`fo-action-btn fo-action-${action}`}
                                                        onClick={() => handleStatusUpdate(order.id, action)}
                                                        disabled={updatingId === order.id}
                                                    >
                                                        {updatingId === order.id ? '...' : (
                                                            <>{actionCfg.icon} <MdArrowForward /> {actionCfg.label}</>
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default FarmerOrders;
