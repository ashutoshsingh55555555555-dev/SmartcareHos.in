import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function Appointment(){
  const [doctors, setDoctors] = useState([])
  const [appointments, setAppointments] = useState([])
  const [form, setForm] = useState({ doctor: '', date: '', time: '', type: 'regular', fee: 0 })
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

  useEffect(() => {
    axios.get(`${API}/doctors`)
      .then(r => setDoctors(r.data))
      .catch(() => {
        setDoctors([
          { _id: '1', name: 'Dr. Sharma', specialization: 'Cardiology', fee: 500 },
          { _id: '2', name: 'Dr. Patel', specialization: 'Neurology', fee: 600 },
          { _id: '3', name: 'Dr. Singh', specialization: 'Orthopedics', fee: 450 }
        ])
      })
    
    fetchAppointments()
  }, [])

  const fetchAppointments = async () => {
    try {
      const token = localStorage.getItem('token')
      const headers = token ? { Authorization: `Bearer ${token}` } : {}
      const res = await axios.get(`${API}/appointments`, { headers })
      setAppointments(res.data || [])
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    const sel = doctors.find(d => d._id === form.doctor)
    if (sel) setForm(f => ({ ...f, fee: sel.fee || 0 }))
  }, [form.doctor, doctors])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    
    if (!form.doctor || !form.date || !form.time) {
      setError('Please fill all fields')
      return
    }

    try {
      const token = localStorage.getItem('token')
      const headers = token ? { Authorization: `Bearer ${token}` } : {}

      await axios.post(`${API}/appointments/book`, {
        doctor: form.doctor, date: form.date, timeSlot: form.time, type: form.type, fee: form.fee
      }, { headers })
      
      setSuccess('✅ Appointment booked successfully!')
      setForm({ doctor: '', date: '', time: '', type: 'regular', fee: 0 })
      fetchAppointments()
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      console.error(err)
      setError('⚠️ Booking failed. Please try again.')
      setTimeout(() => setError(''), 3000)
    }
  }

  const selectedDoctor = doctors.find(d => d._id === form.doctor)

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px', paddingTop: '80px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', color: 'white', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '42px', margin: '0 0 10px 0' }}>📅 Schedule Your Appointment</h1>
          <p style={{ fontSize: '16px', opacity: 0.9 }}>Connect with our experienced doctors and get quality healthcare at your convenience</p>
        </div>

        {/* Main Content Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px', marginBottom: '40px' }}>
          
          {/* Left: Featured Doctors */}
          <div>
            <h2 style={{ color: 'white', marginTop: '0', display: 'flex', alignItems: 'center', gap: '10px' }}>🩺 Featured Doctors</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {doctors.slice(0, 3).map(doc => (
                <div 
                  key={doc._id}
                  onClick={() => setForm({ ...form, doctor: doc._id })}
                  style={{
                    background: form.doctor === doc._id ? 'white' : 'rgba(255,255,255,0.9)',
                    padding: '20px',
                    borderRadius: '15px',
                    cursor: 'pointer',
                    border: form.doctor === doc._id ? '3px solid #667eea' : '2px solid transparent',
                    boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
                    transition: 'all 0.3s ease',
                    transform: form.doctor === doc._id ? 'translateY(-4px)' : 'translateY(0)',
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = form.doctor === doc._id ? 'translateY(-4px)' : 'translateY(0)'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                    <div style={{ fontSize: '32px' }}>👨‍⚕️</div>
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '16px', color: '#333' }}>{doc.name}</div>
                      <div style={{ fontSize: '13px', color: '#666' }}>{doc.specialization}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #eee', paddingTop: '10px' }}>
                    <span style={{ fontSize: '14px', color: '#667eea', fontWeight: 'bold' }}>₹{doc.fee} per session</span>
                    <span style={{ fontSize: '12px', color: '#999' }}>⭐ 4.8</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Booking Form */}
          <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
            <h2 style={{ color: '#333', marginTop: '0', display: 'flex', alignItems: 'center', gap: '10px' }}>✨ Book Now</h2>
            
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

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              
              {/* Doctor Selection */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>
                  👨‍⚕️ Select Doctor
                </label>
                <select 
                  value={form.doctor} 
                  onChange={e => setForm({ ...form, doctor: e.target.value })}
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
                  onFocus={e => e.target.style.borderColor = '#667eea'}
                  onBlur={e => e.target.style.borderColor = '#ddd'}
                >
                  <option value="">-- choose doctor --</option>
                  {doctors.map(d => <option key={d._id} value={d._id}>{d.name} ({d.specialization})</option>)}
                </select>
              </div>

              {/* Date Selection */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>
                  📅 Select Date
                </label>
                <input 
                  type="date" 
                  value={form.date} 
                  onChange={e => setForm({ ...form, date: e.target.value })}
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
                  onFocus={e => e.target.style.borderColor = '#667eea'}
                  onBlur={e => e.target.style.borderColor = '#ddd'}
                />
              </div>

              {/* Time Selection */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>
                  ⏰ Select Time
                </label>
                <input 
                  type="time" 
                  value={form.time} 
                  onChange={e => setForm({ ...form, time: e.target.value })}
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
                  onFocus={e => e.target.style.borderColor = '#667eea'}
                  onBlur={e => e.target.style.borderColor = '#ddd'}
                />
              </div>

              {/* Appointment Type */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>
                  🏥 Appointment Type
                </label>
                <select 
                  value={form.type} 
                  onChange={e => setForm({ ...form, type: e.target.value })}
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
                  onFocus={e => e.target.style.borderColor = '#667eea'}
                  onBlur={e => e.target.style.borderColor = '#ddd'}
                >
                  <option value="regular">Regular Consultation</option>
                  <option value="emergency">🚨 Emergency (Fast-track)</option>
                </select>
              </div>

              {/* Fee Display */}
              {selectedDoctor && (
                <div style={{ background: '#f0f4ff', padding: '12px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#667eea', fontWeight: 'bold' }}>💰 Consultation Fee:</span>
                  <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#667eea' }}>₹{form.fee}</span>
                </div>
              )}

              {/* Submit Button */}
              <button 
                type="submit"
                style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '14px',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                  marginTop: '10px'
                }}
                onMouseEnter={e => {
                  e.target.style.transform = 'translateY(-2px)'
                  e.target.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.6)'
                }}
                onMouseLeave={e => {
                  e.target.style.transform = 'translateY(0)'
                  e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)'
                }}
              >
                📅 Book Appointment
              </button>
            </form>
          </div>
        </div>

        {/* Booked Appointments */}
        {appointments.length > 0 && (
          <div style={{ background: 'rgba(255,255,255,0.95)', padding: '30px', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
            <h2 style={{ color: '#333', marginTop: '0', display: 'flex', alignItems: 'center', gap: '10px' }}>📋 Your Appointments ({appointments.length})</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
              {appointments.map((apt, idx) => {
                const doc = doctors.find(d => d._id === apt.doctor)
                return (
                  <div key={idx} style={{
                    background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
                    padding: '20px',
                    borderRadius: '12px',
                    border: '2px solid #667eea33',
                    transition: 'all 0.3s ease'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                      <span style={{ fontSize: '24px' }}>👨‍⚕️</span>
                      <div>
                        <div style={{ fontWeight: 'bold', color: '#333' }}>{doc ? doc.name : apt.doctor}</div>
                        <div style={{ fontSize: '12px', color: '#666' }}>{doc ? doc.specialization : 'Specialist'}</div>
                      </div>
                    </div>
                    <div style={{ fontSize: '13px', color: '#555', lineHeight: '1.6' }}>
                      <div>📅 {apt.date || 'Date not set'}</div>
                      <div>⏰ {apt.timeSlot || apt.time || 'Time not set'}</div>
                      <div>💰 ₹{apt.fee || 0}</div>
                      <div style={{ marginTop: '8px', display: 'inline-block', background: apt.type === 'emergency' ? '#ff9999' : '#99ff99', color: apt.type === 'emergency' ? '#c00' : '#0c0', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                        {apt.type === 'emergency' ? '🚨 Emergency' : '✅ Regular'}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
