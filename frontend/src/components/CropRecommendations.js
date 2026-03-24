import React, { useState, useEffect, useCallback } from 'react';
import { getFarms, getCropRecommendations, getFertilizerRecommendations, getIrrigationRecommendations } from '../services/api';
import {
  MdLightbulb, MdGrass, MdWaterDrop, MdScience,
  MdCheckCircle, MdWarning, MdArrowForward, MdRefresh
} from 'react-icons/md';
import { GiWheat, GiFertilizerBag, GiWateringCan } from 'react-icons/gi';
import './CropRecommendations.css';

const CROP_TYPES = ['Rice', 'Wheat', 'Corn', 'Tomato', 'Potato', 'Soybean'];

function CropRecommendations({ user, onLogout }) {
  const [farms, setFarms] = useState([]);
  const [activeTab, setActiveTab] = useState('crop');
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  // Crop recommendation inputs
  const [cropForm, setCropForm] = useState({
    farm_id: '', soil_ph: '', nitrogen_level: '', phosphorus_level: '',
    potassium_level: '', temperature_avg: '', rainfall_avg: ''
  });

  // Fertilizer recommendation inputs
  const [fertForm, setFertForm] = useState({
    farm_id: '', crop_type: '', nitrogen_level: '', phosphorus_level: '',
    potassium_level: '', soil_ph: ''
  });

  // Irrigation recommendation inputs
  const [irriForm, setIrriForm] = useState({
    farm_id: '', crop_type: '', soil_moisture: '', temperature_avg: '', rainfall_forecast: ''
  });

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

  const handleCropSubmit = async (e) => {
    e.preventDefault();
    setError(''); setResults(null); setLoading(true);
    try {
      const payload = {
        farm_id: parseInt(cropForm.farm_id),
        soil_ph: parseFloat(cropForm.soil_ph),
        nitrogen_level: parseFloat(cropForm.nitrogen_level),
        phosphorus_level: parseFloat(cropForm.phosphorus_level),
        potassium_level: parseFloat(cropForm.potassium_level),
        temperature_avg: parseFloat(cropForm.temperature_avg),
        rainfall_avg: parseFloat(cropForm.rainfall_avg)
      };
      const res = await getCropRecommendations(payload);
      setResults({ type: 'crop', data: res.data });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to get recommendations');
    } finally { setLoading(false); }
  };

  const handleFertSubmit = async (e) => {
    e.preventDefault();
    setError(''); setResults(null); setLoading(true);
    try {
      const payload = {
        farm_id: parseInt(fertForm.farm_id),
        crop_type: fertForm.crop_type,
        nitrogen_level: parseFloat(fertForm.nitrogen_level),
        phosphorus_level: parseFloat(fertForm.phosphorus_level),
        potassium_level: parseFloat(fertForm.potassium_level),
        soil_ph: parseFloat(fertForm.soil_ph)
      };
      const res = await getFertilizerRecommendations(payload);
      setResults({ type: 'fertilizer', data: res.data });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to get recommendations');
    } finally { setLoading(false); }
  };

  const handleIrriSubmit = async (e) => {
    e.preventDefault();
    setError(''); setResults(null); setLoading(true);
    try {
      const payload = {
        farm_id: parseInt(irriForm.farm_id),
        crop_type: irriForm.crop_type,
        soil_moisture: parseFloat(irriForm.soil_moisture),
        temperature_avg: parseFloat(irriForm.temperature_avg),
        rainfall_forecast: parseFloat(irriForm.rainfall_forecast)
      };
      const res = await getIrrigationRecommendations(payload);
      setResults({ type: 'irrigation', data: res.data });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to get recommendations');
    } finally { setLoading(false); }
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setResults(null);
    setError('');
  };

  const FarmSelect = ({ value, onChange, name = 'farm_id' }) => (
    <div className="cr-form-group">
      <label><MdGrass /> Select Farm *</label>
      <select name={name} value={value} onChange={onChange} required>
        <option value="">Choose a farm...</option>
        {farms.map(f => <option key={f.id} value={f.id}>{f.name} — {f.location || 'No location'}</option>)}
      </select>
    </div>
  );

  if (pageLoading) {
    return (
      <div className="crop-recommendations">
        <div className="container"><div className="loading"><div className="spinner"></div></div></div>
      </div>
    );
  }

  return (
    <div className="crop-recommendations">
      <div className="container">
        {/* Header */}
        <div className="cr-header">
          <div>
            <h1><MdLightbulb className="cr-header-icon" /> Smart Recommendations</h1>
            <p>AI-powered suggestions for your farm</p>
          </div>
        </div>

        {farms.length === 0 ? (
          <div className="cr-empty">
            <MdGrass style={{ fontSize: 64, color: '#9ca3af' }} />
            <h2>No Farms Found</h2>
            <p>Please create a farm first to get recommendations.</p>
          </div>
        ) : (
          <>
            {/* Tabs */}
            <div className="cr-tabs">
              <button className={`cr-tab ${activeTab === 'crop' ? 'active' : ''}`} onClick={() => switchTab('crop')}>
                <GiWheat /> Crop Recommendations
              </button>
              <button className={`cr-tab ${activeTab === 'fertilizer' ? 'active' : ''}`} onClick={() => switchTab('fertilizer')}>
                <GiFertilizerBag /> Fertilizer Advice
              </button>
              <button className={`cr-tab ${activeTab === 'irrigation' ? 'active' : ''}`} onClick={() => switchTab('irrigation')}>
                <GiWateringCan /> Irrigation Plan
              </button>
            </div>

            {/* Crop Recommendation Form */}
            {activeTab === 'crop' && (
              <div className="cr-card">
                <h2><GiWheat /> What Crop Should I Grow?</h2>
                <p className="cr-card-desc">Enter your soil and climate data to get optimal crop suggestions.</p>
                <form onSubmit={handleCropSubmit} className="cr-form">
                  <FarmSelect value={cropForm.farm_id} onChange={e => setCropForm(prev => ({ ...prev, farm_id: e.target.value }))} />
                  <div className="cr-form-section">
                    <h3><MdScience /> Soil Data</h3>
                    <div className="cr-form-row">
                      <div className="cr-form-group">
                        <label>Soil pH *</label>
                        <input type="number" step="0.1" min="0" max="14" placeholder="e.g. 6.5" required
                          value={cropForm.soil_ph} onChange={e => setCropForm(prev => ({ ...prev, soil_ph: e.target.value }))} />
                      </div>
                      <div className="cr-form-group">
                        <label>Nitrogen (kg/ha) *</label>
                        <input type="number" step="1" min="0" placeholder="e.g. 40" required
                          value={cropForm.nitrogen_level} onChange={e => setCropForm(prev => ({ ...prev, nitrogen_level: e.target.value }))} />
                      </div>
                    </div>
                    <div className="cr-form-row">
                      <div className="cr-form-group">
                        <label>Phosphorus (kg/ha) *</label>
                        <input type="number" step="1" min="0" placeholder="e.g. 30" required
                          value={cropForm.phosphorus_level} onChange={e => setCropForm(prev => ({ ...prev, phosphorus_level: e.target.value }))} />
                      </div>
                      <div className="cr-form-group">
                        <label>Potassium (kg/ha) *</label>
                        <input type="number" step="1" min="0" placeholder="e.g. 200" required
                          value={cropForm.potassium_level} onChange={e => setCropForm(prev => ({ ...prev, potassium_level: e.target.value }))} />
                      </div>
                    </div>
                  </div>
                  <div className="cr-form-section">
                    <h3><MdWaterDrop /> Climate Data</h3>
                    <div className="cr-form-row">
                      <div className="cr-form-group">
                        <label>Avg Temperature (°C) *</label>
                        <input type="number" step="0.1" placeholder="e.g. 25" required
                          value={cropForm.temperature_avg} onChange={e => setCropForm(prev => ({ ...prev, temperature_avg: e.target.value }))} />
                      </div>
                      <div className="cr-form-group">
                        <label>Avg Rainfall (mm/year) *</label>
                        <input type="number" step="1" min="0" placeholder="e.g. 1200" required
                          value={cropForm.rainfall_avg} onChange={e => setCropForm(prev => ({ ...prev, rainfall_avg: e.target.value }))} />
                      </div>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary cr-submit" disabled={loading}>
                    {loading ? <><MdRefresh className="spin" /> Analyzing...</> : <><MdLightbulb /> Get Recommendations</>}
                  </button>
                </form>
              </div>
            )}

            {/* Fertilizer Form */}
            {activeTab === 'fertilizer' && (
              <div className="cr-card">
                <h2><GiFertilizerBag /> Fertilizer Recommendations</h2>
                <p className="cr-card-desc">Get precise fertilizer advice based on your soil test results.</p>
                <form onSubmit={handleFertSubmit} className="cr-form">
                  <FarmSelect value={fertForm.farm_id} onChange={e => setFertForm(prev => ({ ...prev, farm_id: e.target.value }))} />
                  <div className="cr-form-group">
                    <label>Crop Type *</label>
                    <select required value={fertForm.crop_type} onChange={e => setFertForm(prev => ({ ...prev, crop_type: e.target.value }))}>
                      <option value="">Select crop...</option>
                      {CROP_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="cr-form-section">
                    <h3><MdScience /> Soil Test Results</h3>
                    <div className="cr-form-row">
                      <div className="cr-form-group">
                        <label>Soil pH *</label>
                        <input type="number" step="0.1" min="0" max="14" placeholder="e.g. 6.5" required
                          value={fertForm.soil_ph} onChange={e => setFertForm(prev => ({ ...prev, soil_ph: e.target.value }))} />
                      </div>
                      <div className="cr-form-group">
                        <label>Nitrogen (kg/ha) *</label>
                        <input type="number" step="1" min="0" placeholder="e.g. 40" required
                          value={fertForm.nitrogen_level} onChange={e => setFertForm(prev => ({ ...prev, nitrogen_level: e.target.value }))} />
                      </div>
                    </div>
                    <div className="cr-form-row">
                      <div className="cr-form-group">
                        <label>Phosphorus (kg/ha) *</label>
                        <input type="number" step="1" min="0" placeholder="e.g. 30" required
                          value={fertForm.phosphorus_level} onChange={e => setFertForm(prev => ({ ...prev, phosphorus_level: e.target.value }))} />
                      </div>
                      <div className="cr-form-group">
                        <label>Potassium (kg/ha) *</label>
                        <input type="number" step="1" min="0" placeholder="e.g. 200" required
                          value={fertForm.potassium_level} onChange={e => setFertForm(prev => ({ ...prev, potassium_level: e.target.value }))} />
                      </div>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary cr-submit" disabled={loading}>
                    {loading ? <><MdRefresh className="spin" /> Analyzing...</> : <><GiFertilizerBag /> Get Fertilizer Plan</>}
                  </button>
                </form>
              </div>
            )}

            {/* Irrigation Form */}
            {activeTab === 'irrigation' && (
              <div className="cr-card">
                <h2><GiWateringCan /> Irrigation Schedule</h2>
                <p className="cr-card-desc">Get smart watering recommendations based on conditions.</p>
                <form onSubmit={handleIrriSubmit} className="cr-form">
                  <FarmSelect value={irriForm.farm_id} onChange={e => setIrriForm(prev => ({ ...prev, farm_id: e.target.value }))} />
                  <div className="cr-form-group">
                    <label>Crop Type *</label>
                    <select required value={irriForm.crop_type} onChange={e => setIrriForm(prev => ({ ...prev, crop_type: e.target.value }))}>
                      <option value="">Select crop...</option>
                      {CROP_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="cr-form-row">
                    <div className="cr-form-group">
                      <label>Current Soil Moisture (%) *</label>
                      <input type="number" step="1" min="0" max="100" placeholder="e.g. 55" required
                        value={irriForm.soil_moisture} onChange={e => setIrriForm(prev => ({ ...prev, soil_moisture: e.target.value }))} />
                    </div>
                    <div className="cr-form-group">
                      <label>Avg Temperature (°C) *</label>
                      <input type="number" step="0.1" placeholder="e.g. 30" required
                        value={irriForm.temperature_avg} onChange={e => setIrriForm(prev => ({ ...prev, temperature_avg: e.target.value }))} />
                    </div>
                  </div>
                  <div className="cr-form-group">
                    <label>Rainfall Forecast (mm, next 3 days) *</label>
                    <input type="number" step="1" min="0" placeholder="e.g. 10" required
                      value={irriForm.rainfall_forecast} onChange={e => setIrriForm(prev => ({ ...prev, rainfall_forecast: e.target.value }))} />
                  </div>
                  <button type="submit" className="btn btn-primary cr-submit" disabled={loading}>
                    {loading ? <><MdRefresh className="spin" /> Analyzing...</> : <><MdWaterDrop /> Get Irrigation Plan</>}
                  </button>
                </form>
              </div>
            )}

            {/* Error */}
            {error && <div className="cr-banner cr-banner-error">{error}</div>}

            {/* Results */}
            {results && results.type === 'crop' && (
              <div className="cr-results">
                <h2><MdCheckCircle className="cr-results-icon" /> Recommended Crops</h2>
                <div className="cr-results-grid">
                  {results.data.recommendations.map((crop, i) => (
                    <div key={i} className={`cr-result-card suitability-${crop.suitability}`}>
                      <div className="cr-result-header">
                        <GiWheat className="cr-result-crop-icon" />
                        <div>
                          <h3>{crop.crop}</h3>
                          <span className={`cr-badge badge-${crop.suitability}`}>
                            {crop.suitability === 'high' ? '🟢 High' : '🟡 Medium'} Suitability
                          </span>
                        </div>
                      </div>
                      <div className="cr-result-yield">
                        <strong>Expected Yield:</strong> {crop.expected_yield}
                      </div>
                      <ul className="cr-reasons">
                        {crop.reasons.map((r, j) => <li key={j}><MdArrowForward /> {r}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {results && results.type === 'fertilizer' && (
              <div className="cr-results">
                <h2><MdCheckCircle className="cr-results-icon" /> Fertilizer Plan for {results.data.crop_type}</h2>
                <div className="cr-results-list">
                  {results.data.recommendations.map((rec, i) => (
                    <div key={i} className="cr-fert-card">
                      <div className="cr-fert-header">
                        <GiFertilizerBag className="cr-fert-icon" />
                        <div>
                          <h3>{rec.nutrient}</h3>
                          <span className="cr-fert-name">{rec.fertilizer}</span>
                        </div>
                        <div className="cr-fert-qty">{rec.quantity_kg_per_ha} kg/ha</div>
                      </div>
                      <div className="cr-fert-details">
                        <p><strong>Timing:</strong> {rec.timing}</p>
                        <p className="cr-fert-reason"><MdWarning /> {rec.reason}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {results && results.type === 'irrigation' && (
              <div className="cr-results">
                <h2><MdCheckCircle className="cr-results-icon" /> Irrigation Recommendations</h2>
                {results.data.recommendations.immediate_action && (
                  <div className={`cr-irri-action ${results.data.recommendations.immediate_action.water_amount_mm === 0 ? 'action-delay' : 'action-urgent'}`}>
                    <MdWaterDrop className="cr-irri-action-icon" />
                    <div>
                      <h3>{results.data.recommendations.immediate_action.action}</h3>
                      {results.data.recommendations.immediate_action.water_amount_mm > 0 && (
                        <p>Apply {results.data.recommendations.immediate_action.water_amount_mm} mm of water</p>
                      )}
                      <p className="cr-irri-reason">{results.data.recommendations.immediate_action.reason}</p>
                    </div>
                  </div>
                )}
                {results.data.recommendations.tips.length > 0 && (
                  <div className="cr-tips">
                    <h3>💡 Tips & Guidelines</h3>
                    <ul>
                      {results.data.recommendations.tips.map((tip, i) => (
                        <li key={i}><MdCheckCircle className="cr-tip-icon" /> {tip}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default CropRecommendations;