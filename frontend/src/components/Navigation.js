import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  MdDashboard,
  MdWbSunny,
  MdShowChart,
  MdBugReport,
  MdLightbulb,
  MdLogout,
  MdPerson,
  MdLandscape,
  MdStorefront,
  MdReceipt,
  MdSettings,
  MdShoppingCart,
  MdMenu,
  MdClose
} from 'react-icons/md';
import { GiWheat } from 'react-icons/gi';
import './Navigation.css';

function Navigation({ user, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Define navigation items based on user type
  let navItems = [];
  let brandPath = '/dashboard';

  if (user?.user_type === 'admin') {
    brandPath = '/admin';
    navItems = [
      { path: '/admin', label: 'Admin Dashboard', icon: MdDashboard },
    ];
  } else if (user?.user_type === 'buyer') {
    brandPath = '/marketplace';
    navItems = [
      { path: '/buyer-dashboard', label: 'Dashboard', icon: MdDashboard },
      { path: '/marketplace', label: 'Marketplace', icon: MdShoppingCart },
      { path: '/my-orders', label: 'My Orders', icon: MdReceipt },
    ];
  } else {
    // Farmers and Agronomists see all farming features
    navItems = [
      { path: '/dashboard', label: 'Dashboard', icon: MdDashboard },
      { path: '/yield-predictor', label: 'Yield Predictor', icon: MdShowChart },
      { path: '/weather', label: 'Weather', icon: MdWbSunny },
      { path: '/crop-recommendations', label: 'Recommendations', icon: MdLightbulb },
      { path: '/disease-detection', label: 'Disease Detection', icon: MdBugReport },
      { path: '/farms', label: 'Farms', icon: MdLandscape },
      { path: '/my-produce', label: 'My Produce', icon: MdStorefront },
      { path: '/farmer-orders', label: 'Orders', icon: MdReceipt },
    ];
  }

  const handleNavigate = (path) => {
    navigate(path);
    setMobileOpen(false);
  };

  return (
    <>
      <nav className="navigation">
        <div className="nav-container">
          <div className="nav-brand" onClick={() => handleNavigate(brandPath)}>
            <GiWheat className="nav-logo" />
            <span className="nav-title">AgriAI</span>
          </div>

          {/* Desktop menu */}
          <div className="nav-menu nav-menu-desktop">
            {navItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <button
                  key={item.path}
                  className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                  onClick={() => navigate(item.path)}
                >
                  <IconComponent className="nav-icon" />
                  <span className="nav-label">{item.label}</span>
                </button>
              );
            })}
            <button
              className={`nav-item ${location.pathname === '/profile' ? 'active' : ''}`}
              onClick={() => navigate('/profile')}
            >
              <MdSettings className="nav-icon" />
              <span className="nav-label">Profile</span>
            </button>
          </div>

          <div className="nav-user nav-user-desktop">
            <div className="user-info">
              <div className="user-avatar">
                <MdPerson />
              </div>
              <div className="user-details">
                <div className="user-name">{user?.full_name}</div>
                <div className="user-type">{user?.user_type}</div>
              </div>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={onLogout}>
              <MdLogout className="btn-icon" />
              <span>Logout</span>
            </button>
          </div>

          {/* Mobile hamburger */}
          <button className="nav-hamburger" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <MdClose /> : <MdMenu />}
          </button>
        </div>
      </nav>

      {/* Mobile sidebar overlay */}
      {mobileOpen && <div className="nav-overlay" onClick={() => setMobileOpen(false)} />}
      <div className={`nav-mobile-sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="mobile-user-section">
          <div className="user-avatar-mobile"><MdPerson /></div>
          <div className="mobile-user-name">{user?.full_name}</div>
          <div className="mobile-user-type">{user?.user_type}</div>
        </div>
        <div className="mobile-nav-items">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <button
                key={item.path}
                className={`mobile-nav-item ${location.pathname === item.path ? 'active' : ''}`}
                onClick={() => handleNavigate(item.path)}
              >
                <IconComponent />
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            className={`mobile-nav-item ${location.pathname === '/profile' ? 'active' : ''}`}
            onClick={() => handleNavigate('/profile')}
          >
            <MdSettings />
            <span>Profile Settings</span>
          </button>
        </div>
        <button className="mobile-logout" onClick={() => { onLogout(); setMobileOpen(false); }}>
          <MdLogout />
          <span>Logout</span>
        </button>
      </div>
    </>
  );
}

export default Navigation;
