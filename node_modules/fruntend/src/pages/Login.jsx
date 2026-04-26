import React, { useState } from 'react'
import axios from 'axios'

export default function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await axios.post(`${API}/auth/login`, { email, password })
      const { token, user } = res.data
      
      // Store token in localStorage
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      
      // Notify parent
      if (onLoginSuccess) onLoginSuccess(user)
      
      alert(`Welcome, ${user.name}!`)
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '30px', maxWidth: '1000px', width: '100%' }}>
        
        {/* Left Section - Welcome */}
        <div style={{ color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h1 style={{ fontSize: '42px', marginBottom: '16px', fontWeight: 'bold' }}>💙 Welcome to SmartCare</h1>
          <p style={{ fontSize: '18px', marginBottom: '24px', opacity: 0.95 }}>Your trusted AI-powered health companion for better healthcare</p>
          
          <div style={{ display: 'grid', gap: '16px' }}>
            <div style={{ background: 'rgba(255,255,255,0.1)', padding: '16px', borderRadius: '10px', backdropFilter: 'blur(10px)' }}>
              <p style={{ fontSize: '24px', margin: '0 0 8px 0' }}>🏥</p>
              <p style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>AI Health Assistant</p>
              <p style={{ fontSize: '13px', opacity: 0.9, margin: '4px 0 0 0' }}>Get instant health guidance with Healthmate</p>
            </div>
            
            <div style={{ background: 'rgba(255,255,255,0.1)', padding: '16px', borderRadius: '10px', backdropFilter: 'blur(10px)' }}>
              <p style={{ fontSize: '24px', margin: '0 0 8px 0' }}>📅</p>
              <p style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>Easy Appointments</p>
              <p style={{ fontSize: '13px', opacity: 0.9, margin: '4px 0 0 0' }}>Book appointments with verified doctors</p>
            </div>
            
            <div style={{ background: 'rgba(255,255,255,0.1)', padding: '16px', borderRadius: '10px', backdropFilter: 'blur(10px)' }}>
              <p style={{ fontSize: '24px', margin: '0 0 8px 0' }}>🔬</p>
              <p style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>Lab & Blood Services</p>
              <p style={{ fontSize: '13px', opacity: 0.9, margin: '4px 0 0 0' }}>Book pathology tests and blood donation</p>
            </div>
          </div>
        </div>

        {/* Right Section - Login Form */}
        <div style={{ background: 'white', borderRadius: '16px', padding: '40px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
          <h2 style={{ fontSize: '28px', marginBottom: '8px', color: '#333', fontWeight: 'bold' }}>Login to SmartCare</h2>
          <p style={{ color: '#666', marginBottom: '30px', fontSize: '14px' }}>Sign in with your credentials to continue</p>

          {error && (
            <div style={{ 
              background: '#fee', 
              border: '2px solid #f88', 
              color: '#c00', 
              padding: '12px', 
              borderRadius: '8px', 
              marginBottom: '20px',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span style={{ fontSize: '18px' }}>⚠️</span>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            {/* Email Input */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#333', fontSize: '14px' }}>
                📧 Email Address
              </label>
              <input 
                type="email" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                placeholder="you@example.com"
                required
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  border: '2px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box',
                  transition: 'all 0.3s'
                }}
                onFocus={e => e.target.style.borderColor = '#667eea'}
                onBlur={e => e.target.style.borderColor = '#ddd'}
              />
            </div>

            {/* Password Input */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#333', fontSize: '14px' }}>
                🔐 Password
              </label>
              <div style={{ position: 'relative' }}>
                <input 
                  type={showPassword ? 'text' : 'password'}
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  placeholder="Enter your password"
                  required
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    border: '2px solid #ddd',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                    boxSizing: 'border-box',
                    transition: 'all 0.3s'
                  }}
                  onFocus={e => e.target.style.borderColor = '#667eea'}
                  onBlur={e => e.target.style.borderColor = '#ddd'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '18px',
                    padding: '4px'
                  }}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', cursor: 'pointer' }}>
                <input type="checkbox" style={{ cursor: 'pointer' }} />
                <span>Remember me</span>
              </label>
              <a href="#" style={{ color: '#667eea', textDecoration: 'none', fontSize: '14px', fontWeight: '600' }}>
                Forgot password?
              </a>
            </div>

            {/* Login Button */}
            <button 
              type="submit" 
              disabled={loading}
              style={{
                width: '100%',
                padding: '14px',
                background: loading ? '#ccc' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '700',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s',
                boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
              }}
              onMouseEnter={e => !loading && (e.target.style.transform = 'translateY(-2px)')}
              onMouseLeave={e => !loading && (e.target.style.transform = 'translateY(0)')}
            >
              {loading ? (
                <span>🔄 Logging in...</span>
              ) : (
                <span>✨ Login to SmartCare</span>
              )}
            </button>
          </form>

          {/* Divider */}
          <div style={{ margin: '24px 0', display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '12px', alignItems: 'center' }}>
            <hr style={{ border: 'none', borderTop: '1px solid #ddd', margin: 0 }} />
            <span style={{ color: '#999', fontSize: '13px' }}>OR</span>
            <hr style={{ border: 'none', borderTop: '1px solid #ddd', margin: 0 }} />
          </div>

          {/* Guest Access */}
          <button
            type="button"
            onClick={() => window.location.href = '/#/'}
            style={{
              width: '100%',
              padding: '12px',
              background: '#f5f5f5',
              color: '#333',
              border: '2px solid #ddd',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s',
              marginBottom: '20px'
            }}
            onMouseEnter={e => {
              e.target.style.background = '#eee'
              e.target.style.borderColor = '#667eea'
            }}
            onMouseLeave={e => {
              e.target.style.background = '#f5f5f5'
              e.target.style.borderColor = '#ddd'
            }}
          >
            🏠 Continue as Guest
          </button>

          {/* Register Link */}
          <p style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px', color: '#666' }}>
            Don't have an account? <a href="#/register" style={{ color: '#667eea', fontWeight: '700', textDecoration: 'none' }}>Create one now</a>
          </p>

          {/* Demo Credentials */}
          <div style={{ marginTop: '20px', padding: '12px', background: '#f0f7ff', borderRadius: '8px', fontSize: '12px', color: '#004085', borderLeft: '4px solid #667eea' }}>
            <p style={{ margin: '0 0 8px 0', fontWeight: '600' }}>💡 Demo Credentials:</p>
            <p style={{ margin: '4px 0' }}>Email: <strong>test@hms.com</strong></p>
            <p style={{ margin: '4px 0' }}>Password: <strong>pass123</strong></p>
          </div>
        </div>
      </div>
    </div>
  )
}
