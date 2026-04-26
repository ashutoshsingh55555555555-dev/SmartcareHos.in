import React from 'react'
import { NavLink } from 'react-router-dom'

const activeStyle = ({ isActive }) => ({
  color: isActive ? '#fff' : 'rgba(255,255,255,0.9)',
  textDecoration: 'none',
  marginLeft: 14,
  padding: '6px 10px',
  borderRadius: 6,
  background: isActive ? 'rgba(255,255,255,0.08)' : 'transparent',
  fontWeight: 600
})

export default function Navbar({ user, onLogout }) {
  return (
    <header>
      <div className="header-inner">
        <div className="brand">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden>
            <rect width="24" height="24" rx="6" fill="#fff" fillOpacity="0.06"></rect>
            <path d="M6 12h12M12 6v12" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path>
          </svg>
          SmartCare
        </div>

        <nav>
          <NavLink to="/" style={activeStyle}>Home</NavLink>
          <NavLink to="/appointment" style={activeStyle}>Appointments</NavLink>
          <NavLink to="/emergency" style={activeStyle}>Emergency</NavLink>
          <NavLink to="/blood" style={activeStyle}>Blood Bank</NavLink>
          <NavLink to="/pathology" style={activeStyle}>Pathology</NavLink>
          <NavLink to="/jobs" style={activeStyle}>Jobs</NavLink>
          <NavLink to="/ai" style={activeStyle}>AI</NavLink>
          <NavLink to="/reviews" style={activeStyle}>Reviews</NavLink>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginLeft: 'auto' }}>
          {user ? (
            <>
              <span style={{ color: '#fff', fontSize: '14px' }}>Hi, {user.name}</span>
              <button 
                onClick={onLogout}
                style={{
                  padding: '6px 12px',
                  background: 'rgba(255,255,255,0.2)',
                  border: 'none',
                  color: '#fff',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" style={activeStyle}>Login</NavLink>
              <NavLink to="/register" style={activeStyle}>Register</NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
