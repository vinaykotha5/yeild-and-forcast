import React from 'react';
import Navigation from './Navigation';

function CropRecommendations({ user, onLogout }) {
  return (
    <div>
      <Navigation user={user} onLogout={onLogout} />
      <div className="container">
        <div className="page-header">
          <h1>🌾 Crop Recommendations</h1>
          <p>Get AI-powered crop suggestions based on your soil and climate</p>
        </div>
        <div className="card">
          <p>Feature coming soon! This will provide optimal crop recommendations.</p>
        </div>
      </div>
    </div>
  );
}

export default CropRecommendations;