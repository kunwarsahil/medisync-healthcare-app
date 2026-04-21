import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/'); };

  const linkClass = ({ isActive }) =>
    `nav-link-item px-3 py-1.5 text-sm font-medium transition-colors ${isActive ? 'nav-link-active' : ''}`

  if (!user) return null;

  return (
    <nav className="nav-bar">
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-14">
        <div className="flex items-center gap-6">
          <span className="font-extrabold text-lg tracking-tight" style={{ color: 'var(--primary)' }}>
            Medi<span style={{ color: 'var(--accent)' }}>Sync</span>
          </span>
          <div className="hidden sm:flex items-center gap-1">
            <NavLink to="/dashboard" className={linkClass} style={({isActive}) => ({color: isActive ? 'var(--primary)' : 'var(--text-secondary)'})}>Dashboard</NavLink>
            <NavLink to="/doctors" className={linkClass} style={({isActive}) => ({color: isActive ? 'var(--primary)' : 'var(--text-secondary)'})}>Doctors</NavLink>
            <NavLink to="/appointments" className={linkClass} style={({isActive}) => ({color: isActive ? 'var(--primary)' : 'var(--text-secondary)'})}>Appointments</NavLink>
            <NavLink to="/book" className={linkClass} style={({isActive}) => ({color: isActive ? 'var(--primary)' : 'var(--text-secondary)'})}>Book</NavLink>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={toggle} className="w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-all hover:scale-110" style={{ background: 'var(--bg-tertiary)' }}>
            {dark ? '☀️' : '🌙'}
          </button>
          <span className="text-xs hidden sm:block" style={{ color: 'var(--text-muted)' }}>{user.name}</span>
          <button onClick={handleLogout} className="btn-primary !py-1.5 !px-3 !text-xs !shadow-none">Sign out</button>
        </div>
      </div>
      <div className="sm:hidden flex items-center gap-1 px-4 pb-2 overflow-x-auto">
        <NavLink to="/dashboard" className={linkClass} style={({isActive}) => ({color: isActive ? 'var(--primary)' : 'var(--text-secondary)'})}>Dashboard</NavLink>
        <NavLink to="/doctors" className={linkClass} style={({isActive}) => ({color: isActive ? 'var(--primary)' : 'var(--text-secondary)'})}>Doctors</NavLink>
        <NavLink to="/appointments" className={linkClass} style={({isActive}) => ({color: isActive ? 'var(--primary)' : 'var(--text-secondary)'})}>Appointments</NavLink>
        <NavLink to="/book" className={linkClass} style={({isActive}) => ({color: isActive ? 'var(--primary)' : 'var(--text-secondary)'})}>Book</NavLink>
      </div>
    </nav>
  );
}
