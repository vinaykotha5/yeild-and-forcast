import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const login = (username, password) => 
  api.post('/auth/login', { username, password });

export const register = (userData) => 
  api.post('/auth/register', userData);

export const getProfile = () => 
  api.get('/auth/profile');

// Dashboard APIs
export const getDashboardOverview = () => 
  api.get('/dashboard/overview');

export const getDiseaseTrends = (days = 90) => 
  api.get(`/dashboard/analytics/disease-trends?days=${days}`);

export const getYieldTrends = (days = 180) => 
  api.get(`/dashboard/analytics/yield-trends?days=${days}`);

export const getAlerts = () => 
  api.get('/dashboard/alerts');

// Farm APIs
export const getFarms = () => 
  api.get('/dashboard/overview');

export const createFarm = (farmData) => 
  api.post('/dashboard/farms', farmData);

export const updateFarm = (farmId, farmData) => 
  api.put(`/dashboard/farms/${farmId}`, farmData);

// Yield Prediction APIs
export const predictYield = (data) => 
  api.post('/yield/predict', data);

export const getYieldHistory = (farmId) => 
  api.get(`/yield/history/${farmId}`);

// Crop Recommendation APIs
export const getCropRecommendations = (data) => 
  api.post('/recommendations/crop', data);

export const getFertilizerRecommendations = (data) => 
  api.post('/recommendations/fertilizer', data);

export const getIrrigationRecommendations = (data) => 
  api.post('/recommendations/irrigation', data);

// Disease Detection APIs
export const detectDisease = (formData) => 
  api.post('/disease/detect', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

export const getDiseaseHistory = (farmId) => 
  api.get(`/disease/history/${farmId}`);

// Weather APIs
export const getCurrentWeather = (farmId) => 
  api.get(`/weather/current/${farmId}`);

export const getWeatherForecast = (farmId) => 
  api.get(`/weather/forecast/${farmId}`);

export const getWeatherAlerts = (farmId) => 
  api.get(`/weather/alerts/${farmId}`);

export default api;