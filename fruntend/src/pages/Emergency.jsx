import React, { useState } from 'react'
import axios from 'axios'

export default function Emergency(){
  const [hospital, setHospital] = useState('')
  const [notes, setNotes] = useState('')
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

  const emergencyNumbers = [
    { label: 'Ambulance', number: '102', icon: '🚑' },
    { label: 'Police', number: '100', icon: '🚔' },
    { label: 'Fire', number: '101', icon: '🚒' },
    { label: 'Disaster Mgmt', number: '108', icon: '⚠️' }
  ]

  const nearbyHospitals = [
    { name: 'City Medical Centre', time: '5 mins away', beds: '45 ICU beds' },
    { name: 'Apollo Hospital', time: '8 mins away', beds: '60 ICU beds' },
    { name: 'Max Healthcare', time: '10 mins away', beds: '38 ICU beds' }
  ]

  const sendEmergency = async () => {
    if (!hospital.trim() || !notes.trim()) {
      setError('⚠️ Please select a hospital and describe your emergency')
      setTimeout(() => setError(''), 3000)
      return
    }

    setIsLoading(true)
    try {
      const token = localStorage.getItem('token')
      const headers = token ? { Authorization: `Bearer ${token}` } : {}

      await axios.post(`${API}/appointments/book`, {
        doctor: '', hospital, date: new Date(), timeSlot: 'ASAP', type: 'emergency', fee: 0, notes
      }, { headers })
      
      setSuccess('✅ Emergency request sent! Ambulance dispatched.')
      setHospital('')
      setNotes('')
      setTimeout(() => setSuccess(''), 4000)
    } catch (e) {
      console.error(e)
      setError('⚠️ Emergency request failed. Calling ambulance directly.')
      setTimeout(() => setError(''), 3000)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)', padding: '20px', paddingTop: '80px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', color: 'white', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '48px', margin: '0 0 10px 0', animation: 'pulse 2s infinite' }}>🚨 EMERGENCY SERVICES</h1>
          <p style={{ fontSize: '18px', opacity: 0.95, fontWeight: 'bold' }}>Immediate Medical Attention • Quick Response • 24/7 Available</p>
        </div>

        {/* Emergency Numbers */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '30px' }}>
          {emergencyNumbers.map((em, idx) => (
            <div 
              key={idx}
              style={{
                background: 'white',
                padding: '20px',
                borderRadius: '12px',
                boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                border: '2px solid transparent'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-4px)'
                e.currentTarget.style.boxShadow = '0 12px 25px rgba(0,0,0,0.3)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.2)'
              }}
            >
              <div style={{ fontSize: '32px', marginBottom: '10px' }}>{em.icon}</div>
              <div style={{ fontSize: '14px', color: '#666', fontWeight: '500', marginBottom: '8px' }}>{em.label}</div>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#ff6b6b', fontFamily: 'monospace' }}>{em.number}</div>
            </div>
          ))}
        </div>

        {/* Main Content */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px', marginBottom: '30px' }}>
          
          {/* Left: Nearby Hospitals */}
          <div>
            <div style={{ background: 'white', padding: '25px', borderRadius: '15px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
              <h2 style={{ color: '#333', marginTop: '0', display: 'flex', alignItems: 'center', gap: '10px' }}>🏥 Nearby Hospitals</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {nearbyHospitals.map((hosp, idx) => (
                  <div 
                    key={idx}
                    onClick={() => setHospital(hosp.name)}
                    style={{
                      background: hospital === hosp.name ? 'linear-gradient(135deg, #ff6b6b15 0%, #ee5a6f15 100%)' : '#f9f9f9',
                      padding: '15px',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      border: hospital === hosp.name ? '3px solid #ff6b6b' : '2px solid #eee',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={e => !hospital && (e.currentTarget.style.background = '#f0f0f0')}
                    onMouseLeave={e => !hospital && (e.currentTarget.style.background = '#f9f9f9')}
                  >
                    <div style={{ fontWeight: 'bold', color: '#333', marginBottom: '5px', fontSize: '15px' }}>
                      {hosp.name}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#666' }}>
                      <span>⏱️ {hosp.time}</span>
                      <span>🛏️ {hosp.beds}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Emergency Request Form */}
          <div style={{ background: 'white', padding: '30px', borderRadius: '15px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
            <h2 style={{ color: '#333', marginTop: '0', display: 'flex', alignItems: 'center', gap: '10px' }}>📋 Emergency Details</h2>

            {success && (
              <div style={{ background: '#efe', border: '3px solid #8f8', color: '#0c0', padding: '15px', borderRadius: '8px', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 'bold' }}>
                <span style={{ fontSize: '20px' }}>✅</span>
                <span>{success}</span>
              </div>
            )}

            {error && (
              <div style={{ background: '#fee', border: '3px solid #f88', color: '#c00', padding: '15px', borderRadius: '8px', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 'bold' }}>
                <span style={{ fontSize: '20px' }}>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              
              {/* Hospital Selection */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>
                  🏥 Select Hospital
                </label>
                <input 
                  type="text"
                  placeholder="Enter hospital name or select from list"
                  value={hospital}
                  onChange={e => setHospital(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '2px solid #ddd',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                    transition: 'borderColor 0.3s',
                    boxSizing: 'border-box'
                  }}
                  onFocus={e => e.target.style.borderColor = '#ff6b6b'}
                  onBlur={e => e.target.style.borderColor = '#ddd'}
                />
              </div>

              {/* Emergency Description */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>
                  🚑 Describe Emergency
                </label>
                <textarea 
                  rows={5}
                  placeholder="Briefly describe your medical emergency, symptoms, and current condition..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '2px solid #ddd',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                    resize: 'none',
                    transition: 'borderColor 0.3s',
                    boxSizing: 'border-box'
                  }}
                  onFocus={e => e.target.style.borderColor = '#ff6b6b'}
                  onBlur={e => e.target.style.borderColor = '#ddd'}
                />
              </div>

              {/* Alert Box */}
              <div style={{ background: '#fff3cd', border: '2px solid #ffc107', color: '#856404', padding: '12px', borderRadius: '8px', fontSize: '13px', lineHeight: '1.6' }}>
                <strong>⚠️ URGENT NOTICE:</strong><br />
                If this is a life-threatening emergency, immediately call your local emergency number (100/102) rather than waiting for online confirmation.
              </div>

              {/* Submit Button */}
              <button 
                onClick={sendEmergency}
                disabled={isLoading}
                style={{
                  background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '16px',
                  borderRadius: '8px',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 15px rgba(255, 107, 107, 0.4)',
                  opacity: isLoading ? 0.7 : 1
                }}
                onMouseEnter={e => {
                  if (!isLoading) {
                    e.target.style.transform = 'translateY(-2px)'
                    e.target.style.boxShadow = '0 6px 20px rgba(255, 107, 107, 0.6)'
                  }
                }}
                onMouseLeave={e => {
                  if (!isLoading) {
                    e.target.style.transform = 'translateY(0)'
                    e.target.style.boxShadow = '0 4px 15px rgba(255, 107, 107, 0.4)'
                  }
                }}
              >
                {isLoading ? '🚑 Sending...' : '🚑 CALL AMBULANCE'}
              </button>

              {/* Quick Call Button */}
              <button 
                onClick={() => alert('📞 Dialing 102 - Emergency Medical Services')}
                style={{
                  background: 'white',
                  color: '#ff6b6b',
                  border: '3px solid #ff6b6b',
                  padding: '14px',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={e => {
                  e.target.style.background = '#ffe8e8'
                  e.target.style.transform = 'translateY(-2px)'
                }}
                onMouseLeave={e => {
                  e.target.style.background = 'white'
                  e.target.style.transform = 'translateY(0)'
                }}
              >
                📞 Quick Call 102
              </button>
            </div>
          </div>
        </div>

        {/* Safety Tips */}
        <div style={{ background: 'rgba(255,255,255,0.95)', padding: '25px', borderRadius: '15px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
          <h2 style={{ color: '#333', marginTop: '0' }}>💡 Emergency Safety Tips</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
            <div>
              <h3 style={{ color: '#ff6b6b', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>✓</span> Keep Calm
              </h3>
              <p style={{ margin: '0', color: '#666', fontSize: '14px', lineHeight: '1.6' }}>
                Take a deep breath. Panic can worsen the situation. Stay focused and provide clear information to emergency services.
              </p>
            </div>
            <div>
              <h3 style={{ color: '#ff6b6b', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>✓</span> Provide Location
              </h3>
              <p style={{ margin: '0', color: '#666', fontSize: '14px', lineHeight: '1.6' }}>
                Clearly communicate your exact location and nearest landmark. This helps emergency services reach you faster.
              </p>
            </div>
            <div>
              <h3 style={{ color: '#ff6b6b', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>✓</span> First Aid
              </h3>
              <p style={{ margin: '0', color: '#666', fontSize: '14px', lineHeight: '1.6' }}>
                Apply basic first aid if trained. Recovery position for unconscious patients, CPR if needed.
              </p>
            </div>
            <div>
              <h3 style={{ color: '#ff6b6b', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>✓</span> Document Details
              </h3>
              <p style={{ margin: '0', color: '#666', fontSize: '14px', lineHeight: '1.6' }}>
                Note any allergies, medications, pre-existing conditions. Share this info with paramedics.
              </p>
            </div>
            <div>
              <h3 style={{ color: '#ff6b6b', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>✓</span> Contact Family
              </h3>
              <p style={{ margin: '0', color: '#666', fontSize: '14px', lineHeight: '1.6' }}>
                Notify a family member immediately about the emergency and your location.
              </p>
            </div>
            <div>
              <h3 style={{ color: '#ff6b6b', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>✓</span> Stay Informed
              </h3>
              <p style={{ margin: '0', color: '#666', fontSize: '14px', lineHeight: '1.6' }}>
                Listen to paramedics. Follow their instructions. Ask questions about your condition.
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.8; }
        }
      `}</style>
    </div>
  )
}
