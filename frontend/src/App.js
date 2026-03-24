import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './components/ToastContext';
import ErrorBoundary from './components/ErrorBoundary';
import Login from './components/Login';
import Signup from './components/Signup';
import Dashboard from './components/Dashboard';
import YieldPredictor from './components/YieldPredictor';
import CropRecommendations from './components/CropRecommendations';
import DiseaseDetection from './components/DiseaseDetection';
import FarmManagement from './components/FarmManagement';
import ProduceManagement from './components/ProduceManagement';
import FarmerOrders from './components/FarmerOrders';
import Weather from './components/Weather';
import Admin from './components/Admin';
import BuyerMarketplace from './components/BuyerMarketplace';
import BuyerDashboard from './components/BuyerDashboard';
import MyOrders from './components/MyOrders';
import ProfileSettings from './components/ProfileSettings';
import NotFound from './components/NotFound';
import Navigation from './components/Navigation';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setIsAuthenticated(true);
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogin = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setIsAuthenticated(true);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
  };

  return (
    <ErrorBoundary>
      <ToastProvider>
        <Router>
          <div className="App">
            {isAuthenticated && <Navigation user={user} onLogout={handleLogout} />}
            <Routes>
              <Route
                path="/login"
                element={
                  isAuthenticated ?
                    <Navigate to="/dashboard" /> :
                    <Login onLogin={handleLogin} />
                }
              />
              <Route
                path="/signup"
                element={
                  isAuthenticated ?
                    <Navigate to="/dashboard" /> :
                    <Signup />
                }
              />
              <Route
                path="/dashboard"
                element={
                  isAuthenticated ?
                    (user?.user_type === 'admin' ?
                      <Navigate to="/admin" /> :
                      <Dashboard user={user} onLogout={handleLogout} />
                    ) :
                    <Navigate to="/login" />
                }
              />
              <Route
                path="/yield-predictor"
                element={
                  isAuthenticated ?
                    <YieldPredictor user={user} onLogout={handleLogout} /> :
                    <Navigate to="/login" />
                }
              />
              <Route
                path="/crop-recommendations"
                element={
                  isAuthenticated ?
                    <CropRecommendations user={user} onLogout={handleLogout} /> :
                    <Navigate to="/login" />
                }
              />
              <Route
                path="/disease-detection"
                element={
                  isAuthenticated ?
                    <DiseaseDetection user={user} onLogout={handleLogout} /> :
                    <Navigate to="/login" />
                }
              />
              <Route
                path="/farms"
                element={
                  isAuthenticated ?
                    <FarmManagement user={user} onLogout={handleLogout} /> :
                    <Navigate to="/login" />
                }
              />
              <Route
                path="/weather"
                element={
                  isAuthenticated ?
                    <Weather user={user} onLogout={handleLogout} /> :
                    <Navigate to="/login" />
                }
              />
              <Route
                path="/my-produce"
                element={
                  isAuthenticated ?
                    <ProduceManagement user={user} onLogout={handleLogout} /> :
                    <Navigate to="/login" />
                }
              />
              <Route
                path="/farmer-orders"
                element={
                  isAuthenticated ?
                    <FarmerOrders user={user} onLogout={handleLogout} /> :
                    <Navigate to="/login" />
                }
              />
              <Route
                path="/admin"
                element={
                  isAuthenticated && user?.user_type === 'admin' ?
                    <Admin user={user} onLogout={handleLogout} /> :
                    <Navigate to="/dashboard" />
                }
              />
              <Route
                path="/marketplace"
                element={
                  isAuthenticated && user?.user_type === 'buyer' ?
                    <BuyerMarketplace user={user} onLogout={handleLogout} /> :
                    <Navigate to="/dashboard" />
                }
              />
              <Route
                path="/buyer-dashboard"
                element={
                  isAuthenticated && user?.user_type === 'buyer' ?
                    <BuyerDashboard user={user} onLogout={handleLogout} /> :
                    <Navigate to="/dashboard" />
                }
              />
              <Route
                path="/my-orders"
                element={
                  isAuthenticated && user?.user_type === 'buyer' ?
                    <MyOrders user={user} onLogout={handleLogout} /> :
                    <Navigate to="/dashboard" />
                }
              />
              <Route
                path="/profile"
                element={
                  isAuthenticated ?
                    <ProfileSettings user={user} onLogout={handleLogout} onUserUpdate={(updatedUser) => {
                      setUser(updatedUser);
                      localStorage.setItem('user', JSON.stringify(updatedUser));
                    }} /> :
                    <Navigate to="/login" />
                }
              />
              <Route
                path="/"
                element={
                  isAuthenticated ?
                    (user?.user_type === 'admin' ?
                      <Navigate to="/admin" /> :
                      user?.user_type === 'buyer' ?
                        <Navigate to="/marketplace" /> :
                        <Navigate to="/dashboard" />
                    ) :
                    <Navigate to="/login" />
                }
              />
              {/* Catch-all 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </Router>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;