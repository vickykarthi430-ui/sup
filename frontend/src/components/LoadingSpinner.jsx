import React from 'react';

export default function LoadingSpinner({ label = 'Loading...', fullPage = false, dark = true }) {
  if (fullPage) {
    return (
      <div className="page-loading">
        <span className={`spinner ${dark ? 'spinner-dark' : ''}`} aria-hidden="true" />
        <span>{label}</span>
      </div>
    );
  }

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <span className={`spinner ${dark ? 'spinner-dark' : ''}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
