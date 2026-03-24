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
  api.post('/auth/register', {
    username: userData.email, // Use email as username
    email: userData.email,
    password: userData.password,
    full_name: userData.full_name,
    phone: userData.phone,
    user_type: userData.user_type
  });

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

export const deleteFarm = (farmId) =>
  api.delete(`/dashboard/farms/${farmId}`);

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

// Admin APIs
export const getAdminStats = () =>
  api.get('/admin/stats');

export const getAllUsers = (params = {}) =>
  api.get('/admin/users', { params });

export const getUserDetails = (userId) =>
  api.get(`/admin/users/${userId}`);

export const updateUser = (userId, data) =>
  api.put(`/admin/users/${userId}`, data);

export const deleteUser = (userId) =>
  api.delete(`/admin/users/${userId}`);

export const toggleUserStatus = (userId) =>
  api.post(`/admin/users/${userId}/toggle-status`);

export const resetUserPassword = (userId, newPassword) =>
  api.post(`/admin/users/${userId}/reset-password`, { new_password: newPassword });

export default api;

// Buyer/Marketplace APIs
export const getMarketplace = (params = {}) =>
  api.get('/buyer/marketplace', { params });

export const placeOrder = (orderData) =>
  api.post('/buyer/orders', orderData);

export const getBuyerOrders = (status) =>
  api.get('/buyer/orders', { params: { status } });

export const getBuyerStats = () =>
  api.get('/buyer/dashboard/stats');

export const cancelOrder = (orderId) =>
  api.put(`/buyer/orders/${orderId}/cancel`);

export const getFarmers = () =>
  api.get('/buyer/farmers');

// Farmer Produce APIs
export const getMyProduce = () =>
  api.get('/farmer/produce');

export const createProduce = (data) =>
  api.post('/farmer/produce', data);

export const updateProduce = (produceId, data) =>
  api.put(`/farmer/produce/${produceId}`, data);

export const deleteProduceItem = (produceId) =>
  api.delete(`/farmer/produce/${produceId}`);

// Farmer Order APIs
export const getFarmerOrders = (status) =>
  api.get('/farmer/orders', { params: { status } });

export const updateOrderStatus = (orderId, status) =>
  api.put(`/farmer/orders/${orderId}/status`, { status });

export const getFarmerStats = () =>
  api.get('/farmer/dashboard/stats');
