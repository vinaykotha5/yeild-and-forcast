import React from 'react';
import Navigation from './Navigation';

function FarmManagement({ user, onLogout }) {
  return (
    <div>
      <Navigation user={user} onLogout={onLogout} />
      <div className="container">
        <div className="page-header">
          <h1>🏞️ Farm Management</h1>
          <p>Create and manage your farms</p>
        </div>
        <div className="card">
          <p>Feature coming soon! Manage all your farms in one place.</p>
        </div>
      </div>
    </div>
  );
}

export default FarmManagement;