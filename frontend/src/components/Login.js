import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../services/api';
import { GiWheat } from 'react-icons/gi';
import { MdEmail, MdLock, MdLogin, MdWbSunny, MdShowChart, MdBugReport, MdVisibility, MdVisibilityOff } from 'react-icons/md';
import './Login.css';

function Login({ onLogin }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await login(username, password);
      const { access_token, user } = response.data;
      onLogin(access_token, user);
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    setUsername('demo');
    setPassword('demo123');
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="logo">
            <GiWheat className="logo-icon" />
            <h1>AgriAI</h1>
          </div>
          <p className="subtitle">AI-Driven Precision Agriculture</p>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">
              <MdEmail /> Email
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="Enter your email"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <MdLock /> Password
            </label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                className="form-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <MdVisibilityOff /> : <MdVisibility />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="spinner" style={{ width: '16px', height: '16px', marginRight: '8px' }}></div>
                Logging in...
              </>
            ) : (
              <>
                <MdLogin /> Login
              </>
            )}
          </button>
        </form>

        <div className="demo-section">
          <p className="demo-text">Try the demo account</p>
          <button
            type="button"
            className="btn btn-secondary btn-block"
            onClick={handleDemoLogin}
          >
            Use Demo Account
          </button>
          <p className="demo-credentials">
            Email: demo@agri.com | Password: demo123
          </p>
        </div>

        <div className="signup-section">
          <p className="signup-text">Don't have an account?</p>
          <button
            type="button"
            className="btn-link"
            onClick={() => navigate('/signup')}
          >
            Create Account
          </button>
        </div>

        <div className="features">
          <div className="feature">
            <MdWbSunny className="feature-icon" />
            <span>Weather Forecasts</span>
          </div>
          <div className="feature">
            <MdShowChart className="feature-icon" />
            <span>Yield Predictions</span>
          </div>
          <div className="feature">
            <MdBugReport className="feature-icon" />
            <span>Disease Detection</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
