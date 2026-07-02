import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/submissions/new', label: 'New Submission' },
  { to: '/submissions', label: 'Records' },
];

function initialsFor(name) {
  if (!name) return '?';
  return name.trim().slice(0, 2).toUpperCase();
}

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  const navLinks = (
    <ul className="nav-list">
      {NAV_ITEMS.map((item) => (
        <li key={item.to}>
          <NavLink
            to={item.to}
            className={({ isActive }) => `nav-link-item${isActive ? ' active' : ''}`}
            onClick={() => setMobileOpen(false)}
          >
            {item.label}
          </NavLink>
        </li>
      ))}
      <li>
        <button type="button" className="nav-link-item" onClick={handleLogout}>
          Log out
        </button>
      </li>
    </ul>
  );

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="brand-mark">
          <div className="brand-stamp">UI</div>
          <div className="brand-text">
            UIMS
            <small>Records Register</small>
          </div>
        </div>
        {navLinks}
        <div className="nav-footer">
          <div className="user-chip">
            <span className="avatar">{initialsFor(user?.username)}</span>
            <span>{user?.username}</span>
          </div>
        </div>
      </aside>

      <div className="app-main">
        <div className="app-topbar">
          <div className="brand-mark" style={{ border: 'none', padding: 0, margin: 0 }}>
            <div className="brand-stamp">UI</div>
            <div className="brand-text">UIMS</div>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ color: '#eef1f6', borderColor: 'rgba(255,255,255,0.3)' }}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? 'Close' : 'Menu'}
          </button>
        </div>
        {mobileOpen && (
          <div style={{ background: 'var(--ink)', padding: '8px 12px 16px' }}>{navLinks}</div>
        )}

        <main className="app-content">{children}</main>
      </div>
    </div>
  );
}
