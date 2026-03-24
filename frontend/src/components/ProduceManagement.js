import React, { useState, useEffect, useCallback } from 'react';
import { getFarms, getMyProduce, createProduce, updateProduce, deleteProduceItem } from '../services/api';
import {
    MdAdd, MdEdit, MdDelete, MdClose, MdSave,
    MdCheckCircle, MdCancel, MdStorefront
} from 'react-icons/md';
import { GiWheat } from 'react-icons/gi';
import './ProduceManagement.css';
import { useToast } from './ToastContext';

const CATEGORIES = ['Cereals', 'Pulses', 'Vegetables', 'Fruits', 'Spices', 'Oilseeds', 'Other'];
const QUALITY_GRADES = ['A', 'B', 'C'];

function ProduceManagement({ user, onLogout }) {
    const [farms, setFarms] = useState([]);
    const [produce, setProduce] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const toast = useToast();
    const [formData, setFormData] = useState({
        farm_id: '', crop_name: '', category: '', quantity_kg: '',
        price_per_kg: '', quality_grade: '', is_organic: false,
        is_certified: false, harvest_date: ''
    });

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const [farmsRes, produceRes] = await Promise.all([getFarms(), getMyProduce()]);
            setFarms(farmsRes.data.farms || []);
            setProduce(produceRes.data.produce || []);
        } catch (err) {
            console.error('Error:', err);
            setError('Failed to load data');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const resetForm = () => {
        setFormData({
            farm_id: '', crop_name: '', category: '', quantity_kg: '',
            price_per_kg: '', quality_grade: '', is_organic: false,
            is_certified: false, harvest_date: ''
        });
        setEditing(null);
        setError('');
    };

    const openCreate = () => { resetForm(); setShowForm(true); };

    const openEdit = (item) => {
        setFormData({
            farm_id: item.farm_id || '',
            crop_name: item.crop_name || '',
            category: item.category || '',
            quantity_kg: item.quantity_kg || '',
            price_per_kg: item.price_per_kg || '',
            quality_grade: item.quality_grade || '',
            is_organic: item.is_organic || false,
            is_certified: item.is_certified || false,
            harvest_date: item.harvest_date || ''
        });
        setEditing(item);
        setShowForm(true);
    };

    const closeForm = () => { setShowForm(false); resetForm(); };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setSuccess('');

        if (!formData.farm_id || !formData.crop_name || !formData.quantity_kg || !formData.price_per_kg) {
            setError('Please fill all required fields');
            return;
        }

        const payload = {
            farm_id: parseInt(formData.farm_id),
            crop_name: formData.crop_name.trim(),
            category: formData.category || null,
            quantity_kg: parseFloat(formData.quantity_kg),
            price_per_kg: parseFloat(formData.price_per_kg),
            quality_grade: formData.quality_grade || null,
            is_organic: formData.is_organic,
            is_certified: formData.is_certified,
            harvest_date: formData.harvest_date || null
        };

        try {
            setSaving(true);
            if (editing) {
                await updateProduce(editing.id, payload);
                setSuccess('Produce updated successfully!');
            } else {
                await createProduce(payload);
                setSuccess('Produce listed successfully!');
            }
            closeForm();
            fetchData();
            setTimeout(() => setSuccess(''), 4000);
        } catch (err) {
            setError(err.response?.data?.error || 'Something went wrong');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (item) => {
        const confirmed = await toast.confirm(`Delete "${item.crop_name}" listing? This cannot be undone.`);
        if (!confirmed) return;
        try {
            await deleteProduceItem(item.id);
            toast.success(`"${item.crop_name}" deleted successfully!`);
            fetchData();
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to delete');
        }
    };

    const toggleAvailability = async (item) => {
        try {
            await updateProduce(item.id, { available: !item.available });
            fetchData();
        } catch (err) {
            setError('Failed to update availability');
        }
    };

    if (loading) {
        return (
            <div className="produce-management">
                <div className="container"><div className="loading"><div className="spinner"></div></div></div>
            </div>
        );
    }

    return (
        <div className="produce-management">
            <div className="container">
                {/* Header */}
                <div className="pm-header">
                    <div>
                        <h1><MdStorefront className="pm-header-icon" /> My Produce</h1>
                        <p>List your produce on the marketplace for buyers</p>
                    </div>
                    <button className="btn btn-primary pm-add-btn" onClick={openCreate}>
                        <MdAdd /> List New Produce
                    </button>
                </div>

                {success && <div className="pm-banner pm-banner-success">{success}</div>}
                {error && !showForm && <div className="pm-banner pm-banner-error">{error}</div>}

                {/* Stats */}
                <div className="pm-stats">
                    <div className="pm-stat">
                        <span className="pm-stat-value">{produce.length}</span>
                        <span className="pm-stat-label">Total Listings</span>
                    </div>
                    <div className="pm-stat">
                        <span className="pm-stat-value">{produce.filter(p => p.available).length}</span>
                        <span className="pm-stat-label">Active</span>
                    </div>
                    <div className="pm-stat">
                        <span className="pm-stat-value">{produce.filter(p => !p.available).length}</span>
                        <span className="pm-stat-label">Unavailable</span>
                    </div>
                </div>

                {/* Produce Grid */}
                {produce.length === 0 ? (
                    <div className="pm-empty">
                        <GiWheat style={{ fontSize: 64, color: '#9ca3af' }} />
                        <h2>No Produce Listed</h2>
                        <p>Start listing your produce to sell on the marketplace.</p>
                        <button className="btn btn-primary" onClick={openCreate}><MdAdd /> List Your First Produce</button>
                    </div>
                ) : (
                    <div className="pm-grid">
                        {produce.map(item => (
                            <div key={item.id} className={`pm-card ${!item.available ? 'pm-card-unavailable' : ''}`}>
                                <div className="pm-card-header">
                                    <GiWheat className="pm-card-icon" />
                                    <div className="pm-card-title">
                                        <h3>{item.crop_name}</h3>
                                        {item.category && <span className="pm-category">{item.category}</span>}
                                    </div>
                                    <div className="pm-card-actions">
                                        <button className="pm-action-btn pm-edit" onClick={() => openEdit(item)} title="Edit">
                                            <MdEdit />
                                        </button>
                                        <button className="pm-action-btn pm-delete" onClick={() => handleDelete(item)} title="Delete">
                                            <MdDelete />
                                        </button>
                                    </div>
                                </div>

                                <div className="pm-card-body">
                                    <div className="pm-info-row">
                                        <span>Quantity</span>
                                        <strong>{item.quantity_kg} kg</strong>
                                    </div>
                                    <div className="pm-info-row">
                                        <span>Price</span>
                                        <strong>₹{item.price_per_kg}/kg</strong>
                                    </div>
                                    {item.quality_grade && (
                                        <div className="pm-info-row">
                                            <span>Grade</span>
                                            <strong className={`pm-grade grade-${item.quality_grade}`}>{item.quality_grade}</strong>
                                        </div>
                                    )}
                                    <div className="pm-badges">
                                        {item.is_organic && <span className="pm-badge pm-badge-organic">🌿 Organic</span>}
                                        {item.is_certified && <span className="pm-badge pm-badge-certified">✓ Certified</span>}
                                    </div>
                                </div>

                                <div className="pm-card-footer">
                                    <span className="pm-farm-name">📍 {item.farm_name}</span>
                                    <button
                                        className={`pm-avail-toggle ${item.available ? 'available' : 'unavailable'}`}
                                        onClick={() => toggleAvailability(item)}
                                    >
                                        {item.available ? <><MdCheckCircle /> Available</> : <><MdCancel /> Unavailable</>}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Modal Form */}
                {showForm && (
                    <div className="pm-modal-overlay" onClick={closeForm}>
                        <div className="pm-modal" onClick={e => e.stopPropagation()}>
                            <div className="pm-modal-header">
                                <h2>{editing ? 'Edit Produce' : 'List New Produce'}</h2>
                                <button className="pm-close-btn" onClick={closeForm}><MdClose /></button>
                            </div>

                            {error && <div className="pm-banner pm-banner-error" style={{ margin: '0 0 16px' }}>{error}</div>}

                            <form onSubmit={handleSubmit} className="pm-form">
                                <div className="pm-form-group">
                                    <label>Farm *</label>
                                    <select name="farm_id" value={formData.farm_id} onChange={handleChange} required>
                                        <option value="">Select farm...</option>
                                        {farms.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                                    </select>
                                </div>

                                <div className="pm-form-row">
                                    <div className="pm-form-group">
                                        <label>Crop Name *</label>
                                        <input type="text" name="crop_name" value={formData.crop_name}
                                            onChange={handleChange} placeholder="e.g. Basmati Rice" required />
                                    </div>
                                    <div className="pm-form-group">
                                        <label>Category</label>
                                        <select name="category" value={formData.category} onChange={handleChange}>
                                            <option value="">Select...</option>
                                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                </div>

                                <div className="pm-form-row">
                                    <div className="pm-form-group">
                                        <label>Quantity (kg) *</label>
                                        <input type="number" step="0.1" min="0" name="quantity_kg"
                                            value={formData.quantity_kg} onChange={handleChange} placeholder="e.g. 500" required />
                                    </div>
                                    <div className="pm-form-group">
                                        <label>Price (₹/kg) *</label>
                                        <input type="number" step="0.01" min="0" name="price_per_kg"
                                            value={formData.price_per_kg} onChange={handleChange} placeholder="e.g. 45.50" required />
                                    </div>
                                </div>

                                <div className="pm-form-row">
                                    <div className="pm-form-group">
                                        <label>Quality Grade</label>
                                        <select name="quality_grade" value={formData.quality_grade} onChange={handleChange}>
                                            <option value="">Select...</option>
                                            {QUALITY_GRADES.map(g => <option key={g} value={g}>Grade {g}</option>)}
                                        </select>
                                    </div>
                                    <div className="pm-form-group">
                                        <label>Harvest Date</label>
                                        <input type="date" name="harvest_date" value={formData.harvest_date} onChange={handleChange} />
                                    </div>
                                </div>

                                <div className="pm-checkbox-row">
                                    <label className="pm-checkbox">
                                        <input type="checkbox" name="is_organic" checked={formData.is_organic} onChange={handleChange} />
                                        <span>🌿 Organic</span>
                                    </label>
                                    <label className="pm-checkbox">
                                        <input type="checkbox" name="is_certified" checked={formData.is_certified} onChange={handleChange} />
                                        <span>✓ Certified</span>
                                    </label>
                                </div>

                                <div className="pm-form-actions">
                                    <button type="button" className="btn btn-secondary" onClick={closeForm}>Cancel</button>
                                    <button type="submit" className="btn btn-primary" disabled={saving}>
                                        <MdSave /> {saving ? 'Saving...' : editing ? 'Update' : 'List Produce'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ProduceManagement;
