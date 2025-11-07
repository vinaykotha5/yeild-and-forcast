import { useState, useEffect } from 'react';
import { getDashboardOverview, getCurrentWeather, getWeatherForecast, getWeatherAlerts } from '../services/api';
import Navigation from './Navigation';
import { 
  MdWbSunny,
  MdCloud,
  MdVisibility,
  MdThermostat,
  MdWarning,
  MdInfo,
  MdCheckCircle
} from 'react-icons/md';
import { WiHumidity, WiRaindrop, WiStrongWind, WiDaySunny } from 'react-icons/wi';
import './Weather.css';

function Weather({ user, onLogout }) {
  const [farms, setFarms] = useState([]);
  const [selectedFarm, setSelectedFarm] = useState(null);
  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchFarms();
  }, []);

  const fetchFarms = async () => {
    try {
      const response = await getDashboardOverview();
      const farmsList = response.data.farms || [];
      setFarms(farmsList);
      if (farmsList.length > 0) {
        setSelectedFarm(farmsList[0].id);
        fetchWeatherData(farmsList[0].id);
      }
    } catch (error) {
      console.error('Error fetching farms:', error);
    }
  };

  const fetchWeatherData = async (farmId) => {
    setLoading(true);
    setError('');
    
    try {
      const [weatherRes, forecastRes, alertsRes] = await Promise.all([
        getCurrentWeather(farmId),
        getWeatherForecast(farmId),
        getWeatherAlerts(farmId)
      ]);
      
      setCurrentWeather(weatherRes.data.weather);
      setForecast(forecastRes.data.forecast);
      setAlerts(alertsRes.data.alerts);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch weather data');
    } finally {
      setLoading(false);
    }
  };

  const handleFarmChange = (e) => {
    const farmId = parseInt(e.target.value);
    setSelectedFarm(farmId);
    fetchWeatherData(farmId);
  };

  const getWeatherIcon = (description) => {
    if (description.includes('clear')) return <WiDaySunny />;
    if (description.includes('cloud')) return <MdCloud />;
    if (description.includes('rain')) return <WiRaindrop />;
    return <MdWbSunny />;
  };

  const getSeverityIcon = (severity) => {
    if (severity === 'high') return <MdWarning />;
    if (severity === 'medium') return <MdInfo />;
    return <MdCheckCircle />;
  };

  return (
    <div className="weather-page">
      <Navigation user={user} onLogout={onLogout} />
      
      <div className="container">
        <div className="page-header">
          <h1>Weather Forecast</h1>
          <p>Real-time weather data and forecasts for your farms</p>
        </div>

        {farms.length > 0 && (
          <div className="farm-selector">
            <label className="form-label">Select Farm</label>
            <select 
              className="form-select" 
              value={selectedFarm || ''} 
              onChange={handleFarmChange}
            >
              {farms.map(farm => (
                <option key={farm.id} value={farm.id}>
                  {farm.name} - {farm.location}
                </option>
              ))}
            </select>
          </div>
        )}

        {error && (
          <div className="alert alert-error">{error}</div>
        )}

        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
          </div>
        ) : currentWeather ? (
          <>
            {/* Current Weather */}
            <div className="card weather-current">
              <div className="weather-main">
                <div className="weather-icon-large">
                  {getWeatherIcon(currentWeather.description)}
                </div>
                <div className="weather-temp">
                  <div className="temp-value">{Math.round(currentWeather.temperature)}°C</div>
                  <div className="temp-desc">{currentWeather.description}</div>
                  <div className="temp-feels">
                    <MdThermostat /> Feels like {Math.round(currentWeather.feels_like)}°C
                  </div>
                </div>
              </div>

              <div className="weather-details">
                <div className="weather-detail">
                  <WiHumidity className="detail-icon" />
                  <div className="detail-content">
                    <div className="detail-label">Humidity</div>
                    <div className="detail-value">{currentWeather.humidity}%</div>
                  </div>
                </div>

                <div className="weather-detail">
                  <WiStrongWind className="detail-icon" />
                  <div className="detail-content">
                    <div className="detail-label">Wind Speed</div>
                    <div className="detail-value">{currentWeather.wind_speed} m/s</div>
                  </div>
                </div>

                <div className="weather-detail">
                  <MdCloud className="detail-icon" />
                  <div className="detail-content">
                    <div className="detail-label">Clouds</div>
                    <div className="detail-value">{currentWeather.clouds}%</div>
                  </div>
                </div>

                <div className="weather-detail">
                  <MdVisibility className="detail-icon" />
                  <div className="detail-content">
                    <div className="detail-label">Visibility</div>
                    <div className="detail-value">{currentWeather.visibility} km</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Weather Alerts */}
            {alerts && alerts.length > 0 && (
              <div className="card">
                <div className="card-header">
                  <h2 className="card-title">Weather Alerts</h2>
                </div>
                <div className="alerts-grid">
                  {alerts.map((alert, index) => (
                    <div key={index} className={`weather-alert alert-${alert.severity}`}>
                      <div className="alert-header">
                        <div className="alert-icon-large">
                          {getSeverityIcon(alert.severity)}
                        </div>
                        <div>
                          <div className="alert-title">{alert.title}</div>
                          <div className="alert-severity">{alert.severity.toUpperCase()}</div>
                        </div>
                      </div>
                      <div className="alert-message">{alert.message}</div>
                      {alert.recommendations && alert.recommendations.length > 0 && (
                        <div className="alert-recommendations">
                          <div className="recommendations-title">Recommendations:</div>
                          <ul>
                            {alert.recommendations.map((rec, i) => (
                              <li key={i}>{rec}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5-Day Forecast */}
            {forecast && forecast.length > 0 && (
              <div className="card">
                <div className="card-header">
                  <h2 className="card-title">5-Day Forecast</h2>
                </div>
                <div className="forecast-grid">
                  {forecast.map((day, index) => (
                    <div key={index} className="forecast-day">
                      <div className="forecast-date">
                        {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </div>
                      <div className="forecast-icon">
                        {getWeatherIcon(day.description)}
                      </div>
                      <div className="forecast-temps">
                        <span className="temp-max">{Math.round(day.temp_max)}°</span>
                        <span className="temp-separator">/</span>
                        <span className="temp-min">{Math.round(day.temp_min)}°</span>
                      </div>
                      <div className="forecast-desc">{day.description}</div>
                      <div className="forecast-details">
                        <div className="forecast-detail">
                          <WiHumidity /> {Math.round(day.humidity_avg)}%
                        </div>
                        <div className="forecast-detail">
                          <WiRaindrop /> {day.rainfall.toFixed(1)}mm
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <MdWbSunny className="empty-icon" />
            <p>No weather data available</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Weather;
