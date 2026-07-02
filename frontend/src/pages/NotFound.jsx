import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="login-screen">
      <div className="login-card" style={{ textAlign: 'center' }}>
        <div className="login-stamp" style={{ margin: '0 auto 18px' }}>
          404
        </div>
        <h1>Page not found</h1>
        <p className="subtitle">The page you&apos;re looking for doesn&apos;t exist.</p>
        <Link to="/dashboard" className="btn btn-accent btn-block">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
