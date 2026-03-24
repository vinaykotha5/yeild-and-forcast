import React, { useState, useEffect, useCallback } from 'react';
import { getFarms, createFarm, updateFarm, deleteFarm } from '../services/api';
import {
  MdAdd, MdEdit, MdDelete, MdLocationOn, MdLandscape,
  MdClose, MdSave, MdTerrain, MdCropSquare,
  MdMyLocation
} from 'react-icons/md';
import { GiWheat, GiFarmTractor } from 'react-icons/gi';
import './FarmManagement.css';
import { useToast } from './ToastContext';

const SOIL_TYPES = [
  'Loamy', 'Sandy Loam', 'Clay Loam', 'Sandy', 'Clay',
  'Silt Loam', 'Silty Clay', 'Peat', 'Chalky', 'Laterite', 'Black Cotton'
];

function FarmManagement({ user, onLogout }) {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingFarm, setEditingFarm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const toast = useToast();
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    latitude: '',
    longitude: '',
    area_hectares: '',
    soil_type: ''
  });

  const fetchFarms = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getFarms();
      setFarms(res.data.farms || []);
    } catch (err) {
      console.error('Error fetching farms:', err);
      setError('Failed to load farms');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFarms();
  }, [fetchFarms]);

  const resetForm = () => {
    setFormData({
      name: '', location: '', latitude: '', longitude: '',
      area_hectares: '', soil_type: ''
    });
    setEditingFarm(null);
    setError('');
  };

  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (farm) => {
    setFormData({
      name: farm.name || '',
      location: farm.location || '',
      latitude: farm.latitude || '',
      longitude: farm.longitude || '',
      area_hectares: farm.area_hectares || '',
      soil_type: farm.soil_type || ''
    });
    setEditingFarm(farm);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    resetForm();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.name.trim()) {
      setError('Farm name is required');
      return;
    }

    const payload = {
      name: formData.name.trim(),
      location: formData.location.trim() || null,
      latitude: formData.latitude ? parseFloat(formData.latitude) : null,
      longitude: formData.longitude ? parseFloat(formData.longitude) : null,
      area_hectares: formData.area_hectares ? parseFloat(formData.area_hectares) : null,
      soil_type: formData.soil_type || null
    };

    try {
      setSaving(true);
      if (editingFarm) {
        await updateFarm(editingFarm.id, payload);
        setSuccess(`"${payload.name}" updated successfully!`);
      } else {
        await createFarm(payload);
        setSuccess(`"${payload.name}" created successfully!`);
      }
      closeForm();
      fetchFarms();
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      const msg = err.response?.data?.error || 'Something went wrong. Please try again.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (farm) => {
    const confirmed = await toast.confirm(`Are you sure you want to delete "${farm.name}"? This will also remove all related data.`);
    if (!confirmed) return;
    try {
      await deleteFarm(farm.id);
      toast.success(`"${farm.name}" deleted successfully!`);
      fetchFarms();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete farm');
    }
  };

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFormData(prev => ({
          ...prev,
          latitude: pos.coords.latitude.toFixed(4),
          longitude: pos.coords.longitude.toFixed(4)
        }));
      },
      () => setError('Unable to retrieve your location')
    );
  };

  if (loading) {
    return (
      <div className="farm-management">
        <div className="container">
          <div className="loading"><div className="spinner"></div></div>
        </div>
      </div>
    );
  }

  return (
    <div className="farm-management">

      <div className="container">
        {/* Header */}
        <div className="fm-header">
          <div>
            <h1><MdLandscape className="fm-header-icon" /> Farm Management</h1>
            <p>Create and manage your farms</p>
          </div>
          <button className="btn btn-primary fm-add-btn" onClick={openCreateForm}>
            <MdAdd /> Add Farm
          </button>
        </div>

        {/* Success / Error Banners */}
        {success && <div className="fm-banner fm-banner-success">{success}</div>}
        {error && !showForm && <div className="fm-banner fm-banner-error">{error}</div>}

        {/* Farm Cards */}
        {farms.length === 0 ? (
          <div className="fm-empty">
            <GiFarmTractor className="fm-empty-icon" />
            <h2>No Farms Yet</h2>
            <p>Add your first farm to get started with yield predictions, weather tracking, and more.</p>
            <button className="btn btn-primary" onClick={openCreateForm}>
              <MdAdd /> Create Your First Farm
            </button>
          </div>
        ) : (
          <div className="fm-grid">
            {farms.map(farm => (
              <div key={farm.id} className="fm-card">
                <div className="fm-card-header">
                  <GiWheat className="fm-card-icon" />
                  <h3>{farm.name}</h3>
                  <div className="fm-card-actions">
                    <button className="fm-edit-btn" onClick={() => openEditForm(farm)} title="Edit farm">
                      <MdEdit />
                    </button>
                    <button className="fm-delete-btn" onClick={() => handleDelete(farm)} title="Delete farm">
                      <MdDelete />
                    </button>
                  </div>
                </div>
                <div className="fm-card-body">
                  {farm.location && (
                    <div className="fm-detail">
                      <MdLocationOn className="fm-detail-icon" />
                      <span>{farm.location}</span>
                    </div>
                  )}
                  {farm.area_hectares && (
                    <div className="fm-detail">
                      <MdCropSquare className="fm-detail-icon" />
                      <span>{farm.area_hectares} hectares</span>
                    </div>
                  )}
                  {farm.soil_type && (
                    <div className="fm-detail">
                      <MdTerrain className="fm-detail-icon" />
                      <span>{farm.soil_type}</span>
                    </div>
                  )}
                  {(farm.latitude && farm.longitude) && (
                    <div className="fm-detail">
                      <MdMyLocation className="fm-detail-icon" />
                      <span>{farm.latitude}, {farm.longitude}</span>
                    </div>
                  )}
                </div>
                <div className="fm-card-footer">
                  <span className="fm-date">Added {new Date(farm.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal Form */}
        {showForm && (
          <div className="fm-modal-overlay" onClick={closeForm}>
            <div className="fm-modal" onClick={e => e.stopPropagation()}>
              <div className="fm-modal-header">
                <h2>{editingFarm ? 'Edit Farm' : 'Add New Farm'}</h2>
                <button className="fm-close-btn" onClick={closeForm}><MdClose /></button>
              </div>

              {error && <div className="fm-banner fm-banner-error" style={{ margin: '0 0 16px' }}>{error}</div>}

              <form onSubmit={handleSubmit} className="fm-form">
                <div className="fm-form-group">
                  <label>Farm Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Green Valley Farm"
                    required
                  />
                </div>

                <div className="fm-form-group">
                  <label>Location</label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="e.g. Fresno County, CA"
                  />
                </div>

                <div className="fm-form-row">
                  <div className="fm-form-group">
                    <label>Latitude</label>
                    <input
                      type="number"
                      step="any"
                      name="latitude"
                      value={formData.latitude}
                      onChange={handleChange}
                      placeholder="e.g. 36.7378"
                    />
                  </div>
                  <div className="fm-form-group">
                    <label>Longitude</label>
                    <input
                      type="number"
                      step="any"
                      name="longitude"
                      value={formData.longitude}
                      onChange={handleChange}
                      placeholder="e.g. -119.7871"
                    />
                  </div>
                  <button type="button" className="fm-detect-btn" onClick={detectLocation} title="Detect my location">
                    <MdMyLocation />
                  </button>
                </div>

                <div className="fm-form-row">
                  <div className="fm-form-group">
                    <label>Area (hectares)</label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      name="area_hectares"
                      value={formData.area_hectares}
                      onChange={handleChange}
                      placeholder="e.g. 50.5"
                    />
                  </div>
                  <div className="fm-form-group">
                    <label>Soil Type</label>
                    <select name="soil_type" value={formData.soil_type} onChange={handleChange}>
                      <option value="">Select soil type</option>
                      {SOIL_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>

                <div className="fm-form-actions">
                  <button type="button" className="btn btn-secondary" onClick={closeForm}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    <MdSave /> {saving ? 'Saving...' : editingFarm ? 'Update Farm' : 'Create Farm'}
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

export default FarmManagement;