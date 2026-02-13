import { useNavigate, useLocation } from 'react-router-dom';
import { 
  MdDashboard, 
  MdWbSunny, 
  MdShowChart, 
  MdBugReport, 
  MdLightbulb,
  MdLogout,
  MdPerson,
  MdLandscape
} from 'react-icons/md';
import { GiWheat } from 'react-icons/gi';
import './Navigation.css';

function Navigation({ user, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  // Define navigation items based on user type
  let navItems = [];
  
  if (user?.user_type === 'admin') {
    // Admin only sees Admin Dashboard
    navItems = [
      { path: '/admin', label: 'Admin Dashboard', icon: MdDashboard },
    ];
  } else if (user?.user_type === 'buyer') {
    // Buyer sees marketplace features
    navItems = [
      { path: '/marketplace', label: 'Marketplace', icon: MdDashboard },
      { path: '/my-orders', label: 'My Orders', icon: MdShowChart },
    ];
  } else {
    // Regular users see all farming features
    navItems = [
      { path: '/dashboard', label: 'Dashboard', icon: MdDashboard },
      { path: '/yield-predictor', label: 'Yield Predictor', icon: MdShowChart },
      { path: '/weather', label: 'Weather', icon: MdWbSunny },
      { path: '/crop-recommendations', label: 'Recommendations', icon: MdLightbulb },
      { path: '/disease-detection', label: 'Disease Detection', icon: MdBugReport },
      { path: '/farms', label: 'Farms', icon: MdLandscape },
    ];
  }

  return (
    <nav className="navigation">
      <div className="nav-container">
        <div className="nav-brand" onClick={() => navigate('/dashboard')}>
          <GiWheat className="nav-logo" />
          <span className="nav-title">AgriAI</span>
        </div>

        <div className="nav-menu">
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
        </div>

        <div className="nav-user">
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
      </div>
    </nav>
  );
}

export default Navigation;
