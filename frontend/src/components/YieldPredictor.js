import React, { useState, useEffect } from 'react';
import { getDashboardOverview, predictYield } from '../services/api';
import Navigation from './Navigation';
import './YieldPredictor.css';

function YieldPredictor({ user, onLogout }) {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    farm_id: '',
    crop_type: 'wheat',
    temperature_avg: 25,
    rainfall_total: 500,
    humidity_avg: 65,
    soil_ph: 6.5,
    nitrogen_level: 45,
    phosphorus_level: 25,
    potassium_level: 180,
    organic_matter: 3.0,
    area_planted: 10,
    days_to_harvest: 120
  });

  useEffect(() => {
    fetchFarms();
  }, []);

  const fetchFarms = async () => {
    try {
      const response = await getDashboardOverview();
      setFarms(response.data.farms || []);
      if (response.data.farms && response.data.farms.length > 0) {
        setFormData(prev => ({ ...prev, farm_id: response.data.farms[0].id }));
      }
    } catch (error) {
      console.error('Error fetching farms:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'crop_type' || name === 'farm_id' ? value : parseFloat(value) || value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await predictYield(formData);
      setResult(response.data.results);
    } catch (err) {
      setError(err.response?.data?.error || 'Prediction failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="yield-predictor">
      <Navigation user={user} onLogout={onLogout} />
      
      <div className="container">
        <div className="page-header">
          <h1>📈 Yield Predictor</h1>
          <p>Predict crop yields using AI-powered analysis</p>
        </div>

        <div className="grid grid-2">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Input Parameters</h2>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Farm</label>
                <select 
                  name="farm_id"
                  className="form-select"
                  value={formData.farm_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a farm</option>
                  {farms.map(farm => (
                    <option key={farm.id} value={farm.id}>
                      {farm.name} ({farm.area_hectares} ha)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Crop Type</label>
                <select 
                  name="crop_type"
                  className="form-select"
                  value={formData.crop_type}
                  onChange={handleChange}
                >
                  <option value="wheat">Wheat</option>
                  <option value="rice">Rice</option>
                  <option value="corn">Corn</option>
                  <option value="tomato">Tomato</option>
                  <option value="potato">Potato</option>
                  <option value="soybean">Soybean</option>
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Temperature (°C)</label>
                  <input 
                    type="number"
                    name="temperature_avg"
                    className="form-input"
                    value={formData.temperature_avg}
                    onChange={handleChange}
                    step="0.1"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Rainfall (mm)</label>
                  <input 
                    type="number"
                    name="rainfall_total"
                    className="form-input"
                    value={formData.rainfall_total}
                    onChange={handleChange}
                    step="0.1"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Humidity (%)</label>
                  <input 
                    type="number"
                    name="humidity_avg"
                    className="form-input"
                    value={formData.humidity_avg}
                    onChange={handleChange}
                    step="0.1"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Soil pH</label>
                  <input 
                    type="number"
                    name="soil_ph"
                    className="form-input"
                    value={formData.soil_ph}
                    onChange={handleChange}
                    step="0.1"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Nitrogen (kg/ha)</label>
                  <input 
                    type="number"
                    name="nitrogen_level"
                    className="form-input"
                    value={formData.nitrogen_level}
                    onChange={handleChange}
                    step="0.1"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Phosphorus (kg/ha)</label>
                  <input 
                    type="number"
                    name="phosphorus_level"
                    className="form-input"
                    value={formData.phosphorus_level}
                    onChange={handleChange}
                    step="0.1"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Potassium (kg/ha)</label>
                  <input 
                    type="number"
                    name="potassium_level"
                    className="form-input"
                    value={formData.potassium_level}
                    onChange={handleChange}
                    step="0.1"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Organic Matter (%)</label>
                  <input 
                    type="number"
                    name="organic_matter"
                    className="form-input"
                    value={formData.organic_matter}
                    onChange={handleChange}
                    step="0.1"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Area Planted (ha)</label>
                  <input 
                    type="number"
                    name="area_planted"
                    className="form-input"
                    value={formData.area_planted}
                    onChange={handleChange}
                    step="0.1"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Days to Harvest</label>
                  <input 
                    type="number"
                    name="days_to_harvest"
                    className="form-input"
                    value={formData.days_to_harvest}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary btn-block"
                disabled={loading}
              >
                {loading ? 'Predicting...' : 'Predict Yield'}
              </button>
            </form>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Prediction Results</h2>
            </div>

            {!result && (
              <div className="empty-state">
                <span className="empty-icon">📊</span>
                <p>Enter parameters and click "Predict Yield" to see results</p>
              </div>
            )}

            {result && (
              <div className="results">
                <div className="result-main">
                  <div className="result-label">Predicted Yield</div>
                  <div className="result-value">
                    {result.predicted_yield_per_hectare.toFixed(2)} kg/ha
                  </div>
                  <div className="result-total">
                    Total: {result.total_expected_yield.toFixed(2)} kg
                  </div>
                </div>

                <div className="result-confidence">
                  <div className="confidence-label">Confidence Interval</div>
                  <div className="confidence-range">
                    <span>{result.confidence_interval.lower.toFixed(2)}</span>
                    <span className="range-separator">—</span>
                    <span>{result.confidence_interval.upper.toFixed(2)}</span>
                  </div>
                  <div className="confidence-unit">kg/ha</div>
                </div>

                <div className={`risk-badge risk-${result.risk_assessment.level}`}>
                  <span className="risk-icon">
                    {result.risk_assessment.level === 'low' ? '✅' : 
                     result.risk_assessment.level === 'medium' ? '⚠️' : '🚨'}
                  </span>
                  <span className="risk-text">
                    {result.risk_assessment.level.toUpperCase()} RISK
                  </span>
                </div>

                {result.risk_assessment.factors && result.risk_assessment.factors.length > 0 && (
                  <div className="risk-factors">
                    <div className="factors-label">Risk Factors:</div>
                    <ul>
                      {result.risk_assessment.factors.map((factor, index) => (
                        <li key={index}>{factor}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="recommendations">
                  <div className="recommendations-label">💡 Recommendations</div>
                  <p>{result.recommendations}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default YieldPredictor;