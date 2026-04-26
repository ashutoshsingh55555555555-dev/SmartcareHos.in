import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function BloodBank() {
  const [requests, setRequests] = useState([])
  const [form, setForm] = useState({ hospital: '', bloodGroup: 'A+', units: 1 })
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  const bloodGroupColors = {
    'A+': '#ff4757', 'A-': '#ff6b7a',
    'B+': '#ff4757', 'B-': '#ff6b7a',
    'AB+': '#ee5a6f', 'AB-': '#f78fb3',
    'O+': '#c23030', 'O-': '#d63031'
  }

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    try {
      const res = await axios.get(`${API}/blood/open`)
      setRequests(res.data || [])
    } catch (err) {
      console.error(err)
      setRequests([])
    }
  }

  const createRequest = async () => {
    if (!form.hospital.trim() || !form.bloodGroup) {
      setError('⚠️ Please fill all fields')
      setTimeout(() => setError(''), 3000)
      return
    }

    setIsLoading(true)
    try {
      const token = localStorage.getItem('token')
      const headers = token ? { Authorization: `Bearer ${token}` } : {}

      await axios.post(`${API}/blood/request`, form, { headers })
      setSuccess('✅ Blood request posted successfully!')
      setForm({ hospital: '', bloodGroup: 'A+', units: 1 })
      fetchRequests()
      setTimeout(() => setSuccess(''), 3000)
    } catch (e) {
      console.error(e)
      setError('⚠️ Could not post request. Please try again.')
      setTimeout(() => setError(''), 3000)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #ee5a6f 0%, #c23030 100%)', padding: '20px', paddingTop: '80px' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', color: 'white', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '42px', margin: '0 0 10px 0' }}>🩸 Blood Bank Portal</h1>
          <p style={{ fontSize: '16px', opacity: 0.95 }}>Save Lives • Request Blood • Find Donors • Connect Community</p>
        </div>

        {/* Blood Type Quick Reference */}
        <div style={{ background: 'rgba(255,255,255,0.95)', padding: '25px', borderRadius: '15px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', marginBottom: '30px' }}>
          <h2 style={{ color: '#333', marginTop: '0', display: 'flex', alignItems: 'center', gap: '10px' }}>🆎 Blood Groups & Compatibility</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '15px' }}>
            {bloodGroups.map(bg => (
              <div
                key={bg}
                onClick={() => setForm({ ...form, bloodGroup: bg })}
                style={{
                  background: bloodGroupColors[bg],
                  color: 'white',
                  padding: '20px',
                  borderRadius: '12px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '18px',
                  border: form.bloodGroup === bg ? '3px solid white' : '2px solid transparent',
                  transition: 'all 0.3s ease',
                  boxShadow: form.bloodGroup === bg ? '0 0 15px rgba(0,0,0,0.3)' : '0 4px 10px rgba(0,0,0,0.2)'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-3px)'
                  e.currentTarget.style.boxShadow = '0 8px 15px rgba(0,0,0,0.3)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = form.bloodGroup === bg ? '0 0 15px rgba(0,0,0,0.3)' : '0 4px 10px rgba(0,0,0,0.2)'
                }}
              >
                {bg}
              </div>
            ))}
          </div>
        </div>

        {/* Main Content Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px', marginBottom: '40px' }}>
          
          {/* Left: Create Request */}
          <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
            <h2 style={{ color: '#333', marginTop: '0', display: 'flex', alignItems: 'center', gap: '10px' }}>❤️ Create Blood Request</h2>

            {success && (
              <div style={{ background: '#efe', border: '2px solid #8f8', color: '#0c0', padding: '12px', borderRadius: '8px', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '18px' }}>✅</span>
                <span>{success}</span>
              </div>
            )}

            {error && (
              <div style={{ background: '#fee', border: '2px solid #f88', color: '#c00', padding: '12px', borderRadius: '8px', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '18px' }}>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              
              {/* Hospital Name */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>
                  🏥 Hospital Name
                </label>
                <input 
                  type="text"
                  placeholder="Enter hospital name or ID"
                  value={form.hospital}
                  onChange={e => setForm({ ...form, hospital: e.target.value })}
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
                  onFocus={e => e.target.style.borderColor = '#ee5a6f'}
                  onBlur={e => e.target.style.borderColor = '#ddd'}
                />
              </div>

              {/* Blood Group Selection */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>
                  🆎 Blood Group
                </label>
                <select 
                  value={form.bloodGroup}
                  onChange={e => setForm({ ...form, bloodGroup: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '2px solid #ddd',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                    cursor: 'pointer',
                    transition: 'borderColor 0.3s',
                    boxSizing: 'border-box'
                  }}
                  onFocus={e => e.target.style.borderColor = '#ee5a6f'}
                  onBlur={e => e.target.style.borderColor = '#ddd'}
                >
                  {bloodGroups.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>

              {/* Units Needed */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>
                  📦 Units Required
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button 
                    onClick={() => setForm({ ...form, units: Math.max(1, form.units - 1) })}
                    style={{
                      background: '#ee5a6f',
                      color: 'white',
                      border: 'none',
                      width: '40px',
                      height: '40px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      fontSize: '18px'
                    }}
                  >
                    −
                  </button>
                  <input 
                    type="number"
                    min="1"
                    max="20"
                    value={form.units}
                    onChange={e => setForm({ ...form, units: Math.max(1, Number(e.target.value)) })}
                    style={{
                      flex: 1,
                      padding: '12px',
                      border: '2px solid #ddd',
                      borderRadius: '8px',
                      fontSize: '16px',
                      fontFamily: 'inherit',
                      textAlign: 'center',
                      boxSizing: 'border-box'
                    }}
                  />
                  <button 
                    onClick={() => setForm({ ...form, units: Math.min(20, form.units + 1) })}
                    style={{
                      background: '#ee5a6f',
                      color: 'white',
                      border: 'none',
                      width: '40px',
                      height: '40px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      fontSize: '18px'
                    }}
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Info Box */}
              <div style={{ background: '#ffe8d6', border: '2px solid #ff9a56', color: '#7d4620', padding: '12px', borderRadius: '8px', fontSize: '13px', lineHeight: '1.6' }}>
                <strong>ℹ️ Blood Units:</strong><br />
                1 unit = 450 mL of blood. Average adult body has 10 units.
              </div>

              {/* Submit Button */}
              <button 
                onClick={createRequest}
                disabled={isLoading}
                style={{
                  background: 'linear-gradient(135deg, #ee5a6f 0%, #c23030 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '14px',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 15px rgba(238, 90, 111, 0.4)',
                  opacity: isLoading ? 0.7 : 1
                }}
                onMouseEnter={e => {
                  if (!isLoading) {
                    e.target.style.transform = 'translateY(-2px)'
                    e.target.style.boxShadow = '0 6px 20px rgba(238, 90, 111, 0.6)'
                  }
                }}
                onMouseLeave={e => {
                  if (!isLoading) {
                    e.target.style.transform = 'translateY(0)'
                    e.target.style.boxShadow = '0 4px 15px rgba(238, 90, 111, 0.4)'
                  }
                }}
              >
                {isLoading ? '📤 Posting...' : '📤 Post Blood Request'}
              </button>
            </div>
          </div>

          {/* Right: Active Requests Stats */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Stats Cards */}
            <div style={{ background: 'white', padding: '25px', borderRadius: '15px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
              <h3 style={{ color: '#333', marginTop: '0' }}>📊 Blood Bank Status</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div style={{ background: '#fee', padding: '15px', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#c23030' }}>{requests.length}</div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Open Requests</div>
                </div>
                <div style={{ background: '#efe', padding: '15px', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#0c0' }}>2.5K+</div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Donors Online</div>
                </div>
              </div>
            </div>

            {/* Urgency Info */}
            <div style={{ background: 'rgba(255,255,255,0.95)', padding: '20px', borderRadius: '15px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
              <h3 style={{ color: '#333', marginTop: '0', display: 'flex', alignItems: 'center', gap: '10px' }}>⚡ Most Urgent</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { group: 'O−', desc: 'Universal donor - Highest demand' },
                  { group: 'AB+', desc: 'Universal recipient - Often needed' },
                  { group: 'B+', desc: 'High demand in emergencies' }
                ].map((item, idx) => (
                  <div key={idx} style={{ background: '#f9f9f9', padding: '12px', borderRadius: '8px', borderLeft: `4px solid ${bloodGroupColors[item.group]}` }}>
                    <div style={{ fontWeight: 'bold', color: '#333', fontSize: '14px' }}>🆎 {item.group}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>{item.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Open Requests List */}
        {requests.length > 0 && (
          <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
            <h2 style={{ color: '#333', marginTop: '0', display: 'flex', alignItems: 'center', gap: '10px' }}>📋 Active Requests ({requests.length})</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
              {requests.map((r, idx) => (
                <div
                  key={idx}
                  style={{
                    background: `linear-gradient(135deg, ${bloodGroupColors[r.bloodGroup]}15 0%, ${bloodGroupColors[r.bloodGroup]}30 100%)`,
                    border: `2px solid ${bloodGroupColors[r.bloodGroup]}`,
                    padding: '20px',
                    borderRadius: '12px',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateY(-4px)'
                    e.currentTarget.style.boxShadow = `0 8px 20px rgba(238, 90, 111, 0.3)`
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: bloodGroupColors[r.bloodGroup] }}>
                      {r.bloodGroup}
                    </div>
                    <div style={{ background: '#fee', color: '#c23030', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                      🔴 URGENT
                    </div>
                  </div>
                  <div style={{ color: '#333', fontSize: '14px', marginBottom: '10px' }}>
                    <strong>🏥 {r.hospital?.name || r.hospital || 'Hospital'}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#666', borderTop: '1px solid rgba(0,0,0,0.1)', paddingTop: '10px' }}>
                    <span>📦 {r.units} unit{r.units !== 1 ? 's' : ''}</span>
                    <span>⏰ {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'Just now'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No Requests Message */}
        {requests.length === 0 && (
          <div style={{ background: 'rgba(255,255,255,0.95)', padding: '40px', borderRadius: '15px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '15px' }}>✅</div>
            <h3 style={{ color: '#333', margin: '0 0 10px 0' }}>No Urgent Requests</h3>
            <p style={{ color: '#666', margin: '0' }}>All blood supply needs are currently met. Thank you for your support!</p>
          </div>
        )}
      </div>
    </div>
  )
}
