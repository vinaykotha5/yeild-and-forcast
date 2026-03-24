import React, { useState, useEffect, useCallback, useRef } from 'react';
import { getFarms, detectDisease, getDiseaseHistory } from '../services/api';
import {
  MdBugReport, MdCloudUpload, MdClose, MdCheckCircle,
  MdWarning, MdHistory, MdRefresh, MdImage
} from 'react-icons/md';
import './DiseaseDetection.css';

const CROP_TYPES = ['Rice', 'Wheat', 'Corn', 'Tomato', 'Potato', 'Soybean', 'Cotton', 'Sugarcane'];

function DiseaseDetection({ user, onLogout }) {
  const [farms, setFarms] = useState([]);
  const [selectedFarm, setSelectedFarm] = useState('');
  const [cropType, setCropType] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const fetchFarms = useCallback(async () => {
    try {
      const res = await getFarms();
      setFarms(res.data.farms || []);
    } catch (err) {
      console.error('Error fetching farms:', err);
    } finally {
      setPageLoading(false);
    }
  }, []);

  useEffect(() => { fetchFarms(); }, [fetchFarms]);

  const fetchHistory = async (farmId) => {
    try {
      const res = await getDiseaseHistory(farmId);
      setHistory(res.data.detections || []);
      setShowHistory(true);
    } catch (err) {
      console.error('Error fetching history:', err);
    }
  };

  const handleFileSelect = (file) => {
    if (!file) return;
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      setError('Please select a JPG or PNG image');
      return;
    }
    setImageFile(file);
    setError('');
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target.result);
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files[0]) handleFileSelect(e.dataTransfer.files[0]);
  };

  const handleDragOver = (e) => { e.preventDefault(); setDragActive(true); };
  const handleDragLeave = () => setDragActive(false);

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setResult(null);

    if (!selectedFarm) { setError('Please select a farm'); return; }
    if (!imageFile) { setError('Please upload an image'); return; }
    if (!cropType) { setError('Please select a crop type'); return; }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('farm_id', selectedFarm);
      formData.append('crop_type', cropType);
      const res = await detectDisease(formData);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Detection failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'low': return '#10b981';
      case 'medium': return '#f59e0b';
      case 'high': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getConfidenceLabel = (conf) => {
    if (conf >= 0.8) return { label: 'High', color: '#10b981' };
    if (conf >= 0.5) return { label: 'Medium', color: '#f59e0b' };
    return { label: 'Low', color: '#ef4444' };
  };

  if (pageLoading) {
    return (
      <div className="disease-detection">
        <div className="container"><div className="loading"><div className="spinner"></div></div></div>
      </div>
    );
  }

  return (
    <div className="disease-detection">
      <div className="container">
        {/* Header */}
        <div className="dd-header">
          <div>
            <h1><MdBugReport className="dd-header-icon" /> Disease Detection</h1>
            <p>Upload leaf images for AI-powered disease identification</p>
          </div>
          {selectedFarm && (
            <button className="btn btn-secondary dd-history-btn" onClick={() => fetchHistory(selectedFarm)}>
              <MdHistory /> View History
            </button>
          )}
        </div>

        {farms.length === 0 ? (
          <div className="dd-empty">
            <MdBugReport style={{ fontSize: 64, color: '#9ca3af' }} />
            <h2>No Farms Found</h2>
            <p>Please create a farm first to use disease detection.</p>
          </div>
        ) : (
          <div className="dd-layout">
            {/* Upload Section */}
            <div className="dd-card dd-upload-section">
              <h2><MdCloudUpload /> Upload & Detect</h2>
              <form onSubmit={handleSubmit} className="dd-form">
                {/* Farm Select */}
                <div className="dd-form-group">
                  <label>Select Farm *</label>
                  <select value={selectedFarm} onChange={e => setSelectedFarm(e.target.value)} required>
                    <option value="">Choose a farm...</option>
                    {farms.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                  </select>
                </div>

                {/* Crop Type */}
                <div className="dd-form-group">
                  <label>Crop Type *</label>
                  <select value={cropType} onChange={e => setCropType(e.target.value)} required>
                    <option value="">Select crop...</option>
                    {CROP_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                {/* Image Upload */}
                <div className="dd-form-group">
                  <label>Leaf Image *</label>
                  {!imagePreview ? (
                    <div
                      className={`dd-dropzone ${dragActive ? 'drag-active' : ''}`}
                      onDrop={handleDrop}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <MdCloudUpload className="dd-dropzone-icon" />
                      <p><strong>Click to upload</strong> or drag and drop</p>
                      <span>JPG or PNG (max 16MB)</span>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/jpg,image/png"
                        onChange={e => handleFileSelect(e.target.files[0])}
                        style={{ display: 'none' }}
                      />
                    </div>
                  ) : (
                    <div className="dd-preview">
                      <img src={imagePreview} alt="Selected leaf" />
                      <button type="button" className="dd-clear-btn" onClick={clearImage}><MdClose /></button>
                      <span className="dd-filename">{imageFile?.name}</span>
                    </div>
                  )}
                </div>

                {error && <div className="dd-error">{error}</div>}

                <button type="submit" className="btn btn-primary dd-submit" disabled={loading}>
                  {loading ? <><MdRefresh className="spin" /> Detecting...</> : <><MdBugReport /> Analyze Image</>}
                </button>
              </form>
            </div>

            {/* Result Section */}
            {result && (
              <div className="dd-card dd-result-section">
                <h2><MdCheckCircle className="dd-result-success" /> Detection Results</h2>

                <div className="dd-result-main">
                  <div className="dd-disease-name">
                    <span className="dd-disease-label">Disease Detected</span>
                    <h3>{result.results.disease.replace(/_/g, ' ')}</h3>
                  </div>

                  <div className="dd-metrics">
                    <div className="dd-metric">
                      <span className="dd-metric-label">Confidence</span>
                      <div className="dd-metric-bar">
                        <div className="dd-bar-fill" style={{
                          width: `${(result.results.confidence * 100)}%`,
                          background: getConfidenceLabel(result.results.confidence).color
                        }}></div>
                      </div>
                      <span className="dd-metric-value" style={{ color: getConfidenceLabel(result.results.confidence).color }}>
                        {(result.results.confidence * 100).toFixed(1)}% ({getConfidenceLabel(result.results.confidence).label})
                      </span>
                    </div>

                    <div className="dd-metric">
                      <span className="dd-metric-label">Severity</span>
                      <span className="dd-severity-badge" style={{
                        background: getSeverityColor(result.results.severity) + '20',
                        color: getSeverityColor(result.results.severity),
                        borderColor: getSeverityColor(result.results.severity)
                      }}>
                        {result.results.severity?.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>

                {result.results.treatment && (
                  <div className="dd-treatment">
                    <h3><MdWarning /> Treatment Recommendation</h3>
                    <p>{result.results.treatment}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* History Modal */}
        {showHistory && (
          <div className="dd-modal-overlay" onClick={() => setShowHistory(false)}>
            <div className="dd-modal" onClick={e => e.stopPropagation()}>
              <div className="dd-modal-header">
                <h2><MdHistory /> Detection History</h2>
                <button className="dd-close-btn" onClick={() => setShowHistory(false)}><MdClose /></button>
              </div>
              {history.length === 0 ? (
                <p className="dd-no-history">No detection history for this farm yet.</p>
              ) : (
                <div className="dd-history-list">
                  {history.map((det, i) => (
                    <div key={i} className="dd-history-item">
                      <div className="dd-history-icon">
                        <MdImage style={{ fontSize: 24, color: '#6b7280' }} />
                      </div>
                      <div className="dd-history-info">
                        <h4>{det.disease_detected?.replace(/_/g, ' ')}</h4>
                        <p>
                          <span className="dd-history-badge" style={{ color: getSeverityColor(det.severity_level) }}>
                            {det.severity_level}
                          </span>
                          &nbsp;·&nbsp;{(det.confidence_score * 100).toFixed(0)}% confidence
                          &nbsp;·&nbsp;{det.crop_type}
                        </p>
                        <span className="dd-history-date">{new Date(det.detection_date).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DiseaseDetection;