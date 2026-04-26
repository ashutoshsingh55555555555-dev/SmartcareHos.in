import React, { useState } from 'react'
import axios from 'axios'

export default function Register({ onRegisterSuccess }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      await axios.post(`${API}/auth/register`, { 
        name, 
        email, 
        password, 
        phone,
        role: 'patient'
      })
      
      setSuccess('Registration successful! Redirecting to login...')
      setName('')
      setEmail('')
      setPassword('')
      setPhone('')
      
      setTimeout(() => {
        if (onRegisterSuccess) onRegisterSuccess()
        window.location.href = '#/login'
      }, 2000)
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '30px', maxWidth: '1000px', width: '100%' }}>
        
        {/* Left Section - Benefits */}
        <div style={{ color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h1 style={{ fontSize: '42px', marginBottom: '16px', fontWeight: 'bold' }}>🎉 Join SmartCare Today!</h1>
          <p style={{ fontSize: '18px', marginBottom: '24px', opacity: 0.95 }}>Start your journey to better healthcare with our AI-powered platform</p>
          
          <div style={{ display: 'grid', gap: '16px' }}>
            <div style={{ background: 'rgba(255,255,255,0.1)', padding: '16px', borderRadius: '10px', backdropFilter: 'blur(10px)' }}>
              <p style={{ fontSize: '24px', margin: '0 0 8px 0' }}>✨</p>
              <p style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>Smart Health Guidance</p>
              <p style={{ fontSize: '13px', opacity: 0.9, margin: '4px 0 0 0' }}>Get personalized recommendations from Healthmate AI</p>
            </div>
            
            <div style={{ background: 'rgba(255,255,255,0.1)', padding: '16px', borderRadius: '10px', backdropFilter: 'blur(10px)' }}>
              <p style={{ fontSize: '24px', margin: '0 0 8px 0' }}>🏆</p>
              <p style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>Verified Doctors</p>
              <p style={{ fontSize: '13px', opacity: 0.9, margin: '4px 0 0 0' }}>Consult with trusted medical professionals</p>
            </div>
            
            <div style={{ background: 'rgba(255,255,255,0.1)', padding: '16px', borderRadius: '10px', backdropFilter: 'blur(10px)' }}>
              <p style={{ fontSize: '24px', margin: '0 0 8px 0' }}>🔒</p>
              <p style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>Your Privacy Protected</p>
              <p style={{ fontSize: '13px', opacity: 0.9, margin: '4px 0 0 0' }}>Your health data is secure and encrypted</p>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.1)', padding: '16px', borderRadius: '10px', backdropFilter: 'blur(10px)' }}>
              <p style={{ fontSize: '24px', margin: '0 0 8px 0' }}>📱</p>
              <p style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>24/7 Access</p>
              <p style={{ fontSize: '13px', opacity: 0.9, margin: '4px 0 0 0' }}>Book appointments anytime, anywhere</p>
            </div>
          </div>
        </div>

        {/* Right Section - Registration Form */}
        <div style={{ background: 'white', borderRadius: '16px', padding: '40px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
          <h2 style={{ fontSize: '28px', marginBottom: '8px', color: '#333', fontWeight: 'bold' }}>Create Your Account</h2>
          <p style={{ color: '#666', marginBottom: '24px', fontSize: '14px' }}>Join thousands of patients using SmartCare</p>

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

          {success && (
            <div style={{ 
              background: '#efe', 
              border: '2px solid #8f8', 
              color: '#0c0', 
              padding: '12px', 
              borderRadius: '8px', 
              marginBottom: '20px',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span style={{ fontSize: '18px' }}>✅</span>
              {success}
            </div>
          )}

          <form onSubmit={handleRegister}>
            {/* Full Name Input */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#333', fontSize: '14px' }}>
                👤 Full Name
              </label>
              <input 
                type="text" 
                value={name} 
                onChange={e => setName(e.target.value)} 
                placeholder="John Doe"
                required
                style={{
                  width: '100%',
                  padding: '11px 12px',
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

            {/* Email Input */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#333', fontSize: '14px' }}>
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
                  padding: '11px 12px',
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
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#333', fontSize: '14px' }}>
                🔐 Password
              </label>
              <div style={{ position: 'relative' }}>
                <input 
                  type={showPassword ? 'text' : 'password'}
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  placeholder="Create a strong password"
                  required
                  style={{
                    width: '100%',
                    padding: '11px 12px',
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

            {/* Phone Input */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#333', fontSize: '14px' }}>
                📱 Phone Number (Optional)
              </label>
              <input 
                type="tel" 
                value={phone} 
                onChange={e => setPhone(e.target.value)} 
                placeholder="9876543210"
                style={{
                  width: '100%',
                  padding: '11px 12px',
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

            {/* Terms Checkbox */}
            <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '13px', color: '#666' }}>
              <input type="checkbox" required style={{ marginTop: '4px', cursor: 'pointer' }} />
              <span>I agree to the <a href="#" style={{ color: '#667eea', textDecoration: 'none' }}>Terms of Service</a> and <a href="#" style={{ color: '#667eea', textDecoration: 'none' }}>Privacy Policy</a></span>
            </div>

            {/* Register Button */}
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
                <span>🔄 Creating Account...</span>
              ) : (
                <span>✨ Create My Account</span>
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

          {/* Login Link */}
          <p style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px', color: '#666' }}>
            Already have an account? <a href="#/login" style={{ color: '#667eea', fontWeight: '700', textDecoration: 'none' }}>Login here</a>
          </p>
        </div>
      </div>
    </div>
  )
}
