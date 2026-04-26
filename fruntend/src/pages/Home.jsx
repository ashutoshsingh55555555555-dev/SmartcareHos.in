import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

export default function Home(){
  const [symptoms, setSymptoms] = useState('')
  const [suggestions, setSuggestions] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

  const quickCheck = async () => {
    if (!symptoms.trim()) return setSuggestions(['Type symptoms to get a quick suggestion.'])
    
    setIsLoading(true)
    try {
      const res = await axios.post(`${API}/ai/symptom-check`, { symptoms })
      setSuggestions(res.data.suggestions || ['No suggestions available'])
    } catch (e) {
      setSuggestions(['AI service not available (demo).'])
    } finally {
      setIsLoading(false)
    }
  }

  const actions = [
    { to: '/appointment', title: 'Appointments', emoji: '📅', desc: 'Book doctor visits', color: '#667eea' },
    { to: '/emergency', title: 'Emergency', emoji: '🚨', desc: 'Quick ambulance', color: '#ff6b6b' },
    { to: '/blood', title: 'Blood Bank', emoji: '🩸', desc: 'Find donors', color: '#ee5a6f' },
    { to: '/pathology', title: 'Lab Tests', emoji: '🔬', desc: 'Diagnostics', color: '#667eea' },
    { to: '/ai', title: 'Health AI', emoji: '🤖', desc: 'Smart advice', color: '#667eea' },
    { to: '/jobs', title: 'Staff Jobs', emoji: '💼', desc: 'Hiring portal', color: '#667eea' }
  ]

  const features = [
    { icon: '👨‍⚕️', title: 'Expert Doctors', desc: 'Verified medical professionals' },
    { icon: '📱', title: 'Easy Booking', desc: 'Quick appointment scheduling' },
    { icon: '🚑', title: '24/7 Emergency', desc: 'Immediate ambulance service' },
    { icon: '🏥', title: 'Lab Services', desc: 'Comprehensive diagnostics' }
  ]

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', paddingTop: '60px' }}>
      
      {/* Hero Section */}
      <section style={{ padding: '40px 20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '40px', alignItems: 'center' }}>
            
            {/* Left: Hero Text */}
            <div style={{ color: 'white' }}>
              <h1 style={{ fontSize: '48px', margin: '0 0 15px 0', fontWeight: 'bold' }}>
                Welcome to Healthmate 🏥
              </h1>
              <p style={{ fontSize: '18px', opacity: 0.95, marginBottom: '20px', lineHeight: '1.6' }}>
                Your complete healthcare companion with AI-powered symptom checker, instant appointments, emergency services, lab diagnostics, and more — all in one platform.
              </p>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '30px' }}>
                <Link to="/appointment" style={{
                  background: 'white',
                  color: '#667eea',
                  padding: '12px 24px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  fontWeight: 'bold',
                  transition: 'all 0.3s',
                  boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                  cursor: 'pointer'
                }} onMouseEnter={e => e.target.style.transform = 'translateY(-2px)'} onMouseLeave={e => e.target.style.transform = 'translateY(0)'}>
                  📅 Book Appointment
                </Link>
                <Link to="/ai" style={{
                  background: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  padding: '12px 24px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  fontWeight: 'bold',
                  border: '2px solid white',
                  transition: 'all 0.3s',
                  cursor: 'pointer'
                }} onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.3)'} onMouseLeave={e => e.target.style.background = 'rgba(255,255,255,0.2)'}>
                  🤖 AI Health Check
                </Link>
              </div>
              <div style={{ fontSize: '14px', opacity: 0.9, display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                <div>✅ 1000+ Doctors</div>
                <div>✅ ISO Certified Labs</div>
                <div>✅ 24/7 Support</div>
              </div>
            </div>

            {/* Right: Quick Check Card */}
            <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
              <h2 style={{ color: '#333', marginTop: '0', display: 'flex', alignItems: 'center', gap: '10px' }}>🩺 Quick Health Check</h2>
              <p style={{ color: '#666', fontSize: '14px', margin: '0 0 15px 0' }}>Describe your symptoms for instant AI suggestions</p>
              
              <textarea 
                rows={4}
                value={symptoms}
                onChange={e => setSymptoms(e.target.value)}
                placeholder="e.g., fever, cough, sore throat, headache..."
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '8px',
                  border: '2px solid #ddd',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                  resize: 'none',
                  transition: 'borderColor 0.3s',
                  boxSizing: 'border-box'
                }}
                onFocus={e => e.target.style.borderColor = '#667eea'}
                onBlur={e => e.target.style.borderColor = '#ddd'}
              />
              
              <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                <button 
                  onClick={quickCheck}
                  disabled={isLoading}
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    border: 'none',
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                    fontWeight: 'bold',
                    fontSize: '15px',
                    transition: 'all 0.3s',
                    opacity: isLoading ? 0.7 : 1
                  }}
                  onMouseEnter={e => !isLoading && (e.target.style.transform = 'translateY(-2px)')}
                  onMouseLeave={e => !isLoading && (e.target.style.transform = 'translateY(0)')}
                >
                  {isLoading ? '⏳ Checking...' : '✨ Quick Check'}
                </button>
                <Link to="/ai" style={{
                  padding: '12px 20px',
                  borderRadius: '8px',
                  background: '#f0f4ff',
                  color: '#667eea',
                  textDecoration: 'none',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid #667eea',
                  transition: 'all 0.3s'
                }} onMouseEnter={e => e.target.style.background = '#e6ebff'} onMouseLeave={e => e.target.style.background = '#f0f4ff'}>
                  Full AI →
                </Link>
              </div>

              {suggestions && (
                <div style={{ marginTop: '20px', padding: '15px', background: '#f9f9f9', borderRadius: '8px', border: '2px solid #667eea33' }}>
                  <div style={{ fontWeight: 'bold', color: '#333', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    💡 AI Suggestions:
                  </div>
                  <ul style={{ margin: '0', paddingLeft: '20px', color: '#555', fontSize: '13px', lineHeight: '1.8' }}>
                    {suggestions.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={{ padding: '40px 20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <h2 style={{ color: 'white', textAlign: 'center', fontSize: '36px', marginBottom: '40px' }}>✨ Why Choose Healthmate?</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '40px' }}>
            {features.map((feat, idx) => (
              <div key={idx} style={{
                background: 'rgba(255,255,255,0.95)',
                padding: '25px',
                borderRadius: '15px',
                textAlign: 'center',
                boxShadow: '0 8px 20px rgba(0,0,0,0.1)',
                transition: 'all 0.3s'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-8px)'
                e.currentTarget.style.boxShadow = '0 12px 30px rgba(0,0,0,0.2)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.1)'
              }}>
                <div style={{ fontSize: '40px', marginBottom: '12px' }}>{feat.icon}</div>
                <h3 style={{ color: '#333', margin: '0 0 8px 0' }}>{feat.title}</h3>
                <p style={{ color: '#666', margin: '0', fontSize: '13px' }}>{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Actions Grid */}
      <section style={{ padding: '40px 20px' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <h2 style={{ color: 'white', textAlign: 'center', fontSize: '36px', marginBottom: '40px' }}>🚀 Quick Access Services</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
            {actions.map(action => (
              <Link key={action.to} to={action.to} style={{ textDecoration: 'none' }}>
                <div style={{
                  background: 'white',
                  padding: '25px',
                  borderRadius: '15px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  boxShadow: '0 8px 20px rgba(0,0,0,0.1)',
                  border: `3px solid ${action.color}33`
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-8px)'
                  e.currentTarget.style.boxShadow = `0 12px 30px ${action.color}40`
                  e.currentTarget.style.borderColor = action.color
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.1)'
                  e.currentTarget.style.borderColor = `${action.color}33`
                }}>
                  <div style={{ fontSize: '48px', marginBottom: '12px' }}>{action.emoji}</div>
                  <h3 style={{ color: '#333', margin: '0 0 8px 0', fontSize: '18px' }}>{action.title}</h3>
                  <p style={{ color: '#666', margin: '0', fontSize: '12px' }}>{action.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: '60px 20px 40px 20px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', background: 'white', padding: '40px', borderRadius: '20px', boxShadow: '0 20px 60px rgba(0,0,0,0.15)', textAlign: 'center' }}>
          <h2 style={{ color: '#333', fontSize: '32px', margin: '0 0 15px 0' }}>🏥 Ready to Get Started?</h2>
          <p style={{ color: '#666', fontSize: '16px', margin: '0 0 30px 0' }}>Join thousands of users who trust Healthmate for their healthcare needs</p>
          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/appointment" style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              padding: '14px 32px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: 'bold',
              transition: 'all 0.3s',
              boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
            }} onMouseEnter={e => e.target.style.transform = 'translateY(-3px)'} onMouseLeave={e => e.target.style.transform = 'translateY(0)'}>
              📅 Book Appointment Now
            </Link>
            <Link to="/ai" style={{
              background: 'white',
              color: '#667eea',
              padding: '14px 32px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: 'bold',
              border: '2px solid #667eea',
              transition: 'all 0.3s'
            }} onMouseEnter={e => e.target.style.background = '#f0f4ff'} onMouseLeave={e => e.target.style.background = 'white'}>
              🤖 Try AI Health Check
            </Link>
          </div>
        </div>
      </section>

      {/* Footer Info */}
      <div style={{ padding: '30px 20px', background: 'rgba(255,255,255,0.1)', color: 'white', textAlign: 'center', fontSize: '13px' }}>
        <p style={{ margin: '0 0 10px 0' }}>💬 24/7 Customer Support • 🔒 100% Secure & Confidential • ✅ ISO Certified Services</p>
        <p style={{ margin: '0' }}>© 2026 Healthmate. All rights reserved.</p>
      </div>
    </div>
  )
}
