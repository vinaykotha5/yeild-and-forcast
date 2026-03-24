import { useNavigate } from 'react-router-dom';
import { MdHome, MdSearch } from 'react-icons/md';
import './NotFound.css';

function NotFound() {
    const navigate = useNavigate();

    return (
        <div className="not-found-page">
            <div className="not-found-content">
                <div className="not-found-code">404</div>
                <h1>Page Not Found</h1>
                <p>The page you're looking for doesn't exist or has been moved.</p>
                <div className="not-found-actions">
                    <button className="btn btn-primary" onClick={() => navigate('/')}>
                        <MdHome /> Go Home
                    </button>
                    <button className="btn btn-secondary" onClick={() => navigate(-1)}>
                        Go Back
                    </button>
                </div>
            </div>
        </div>
    );
}

export default NotFound;
