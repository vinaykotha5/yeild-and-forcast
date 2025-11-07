import React from 'react';
import Navigation from './Navigation';

function DiseaseDetection({ user, onLogout }) {
  return (
    <div>
      <Navigation user={user} onLogout={onLogout} />
      <div className="container">
        <div className="page-header">
          <h1>🔬 Disease Detection</h1>
          <p>Upload leaf images for AI-powered disease identification</p>
        </div>
        <div className="card">
          <p>Feature coming soon! Upload plant images to detect diseases.</p>
        </div>
      </div>
    </div>
  );
}

export default DiseaseDetection;