import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function Pathology() {
  const [tests, setTests] = useState([])
  const [selectedTest, setSelectedTest] = useState(null)
  const [formData, setFormData] = useState({ date: '', slot: '', homeCollection: false })
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const API = import.meta.env.VITE_API_API || 'http://localhost:4000/api'

  const timeSlots = [
    { time: '9:00 AM - 10:00 AM', icon: '🌅' },
    { time: '10:00 AM - 11:00 AM', icon: '☀️' },
    { time: '2:00 PM - 3:00 PM', icon: '🌤️' },
    { time: '4:00 PM - 5:00 PM', icon: '🌆' }
  ]

  useEffect(() => {
    axios.get(`${API}/pathology/tests`)
      .then(r => setTests(r.data))
      .catch(() => setTests([]))
  }, [])

  const selectedTestData = tests.find(t => t._id === selectedTest)

  const handleBook = async (e) => {
    e.preventDefault()
    if (!selectedTest || !formData.date || !formData.slot) {
      setError('⚠️ Please select test, date, and time slot')
      setTimeout(() => setError(''), 3000)
      return
    }

    setIsLoading(true)
    try {
      const token = localStorage.getItem('token')
      const headers = token ? { Authorization: `Bearer ${token}` } : {}
      
      await axios.post(`${API}/pathology/book`, 
        { testId: selectedTest, ...formData },
        { headers }
      )
      
      setSuccess('✅ Lab test booked successfully! Report will be available in 1-3 days.')
      setSelectedTest(null)
      setFormData({ date: '', slot: '', homeCollection: false })
      setTimeout(() => setSuccess(''), 4000)
    } catch (err) {
      setError('⚠️ Booking failed: ' + (err.response?.data?.message || 'Please try again'))
      setTimeout(() => setError(''), 3000)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px', paddingTop: '80px' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', color: 'white', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '42px', margin: '0 0 10px 0' }}>🔬 Lab Tests & Pathology</h1>
          <p style={{ fontSize: '16px', opacity: 0.95 }}>Professional Diagnostics • Quick Reports • Home Sample Collection Available</p>
        </div>

        {/* Info Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px', marginBottom: '40px' }}>
          <div style={{ background: 'rgba(255,255,255,0.95)', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', textAlign: 'center' }}>
            <div style={{ fontSize: '32px', marginBottom: '10px' }}>📋</div>
            <div style={{ fontWeight: 'bold', color: '#333', marginBottom: '5px' }}>Wide Range</div>
            <div style={{ fontSize: '13px', color: '#666' }}>100+ diagnostic tests available</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.95)', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', textAlign: 'center' }}>
            <div style={{ fontSize: '32px', marginBottom: '10px' }}>🏥</div>
            <div style={{ fontWeight: 'bold', color: '#333', marginBottom: '5px' }}>Certified Labs</div>
            <div style={{ fontSize: '13px', color: '#666' }}>ISO certified facilities</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.95)', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', textAlign: 'center' }}>
            <div style={{ fontSize: '32px', marginBottom: '10px' }}>⚡</div>
            <div style={{ fontWeight: 'bold', color: '#333', marginBottom: '5px' }}>Fast Reports</div>
            <div style={{ fontSize: '13px', color: '#666' }}>Results in 1-3 days</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.95)', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', textAlign: 'center' }}>
            <div style={{ fontSize: '32px', marginBottom: '10px' }}>🏠</div>
            <div style={{ fontWeight: 'bold', color: '#333', marginBottom: '5px' }}>Home Collection</div>
            <div style={{ fontSize: '13px', color: '#666' }}>Sample pickup at your door</div>
          </div>
        </div>

        {/* Main Content */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px', marginBottom: '40px' }}>
          
          {/* Available Tests */}
          <div>
            <h2 style={{ color: 'white', marginTop: '0', display: 'flex', alignItems: 'center', gap: '10px' }}>🧬 Available Tests</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {tests.length === 0 ? (
                <div style={{ background: 'rgba(255,255,255,0.9)', padding: '20px', borderRadius: '12px', textAlign: 'center', color: '#666' }}>
                  Loading tests...
                </div>
              ) : (
                tests.map(test => (
                  <div
                    key={test._id}
                    onClick={() => setSelectedTest(test._id)}
                    style={{
                      background: selectedTest === test._id ? 'white' : 'rgba(255,255,255,0.9)',
                      padding: '18px',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      border: selectedTest === test._id ? '3px solid #667eea' : '2px solid transparent',
                      boxShadow: selectedTest === test._id ? '0 8px 20px rgba(0,0,0,0.2)' : '0 4px 10px rgba(0,0,0,0.1)',
                      transition: 'all 0.3s ease',
                      transform: selectedTest === test._id ? 'translateY(-2px)' : 'translateY(0)'
                    }}
                    onMouseEnter={e => {
                      if (selectedTest !== test._id) {
                        e.currentTarget.style.transform = 'translateY(-2px)'
                        e.currentTarget.style.boxShadow = '0 6px 15px rgba(0,0,0,0.15)'
                      }
                    }}
                    onMouseLeave={e => {
                      if (selectedTest !== test._id) {
                        e.currentTarget.style.transform = 'translateY(0)'
                        e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.1)'
                      }
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 'bold', color: '#333', fontSize: '15px' }}>🧪 {test.name}</div>
                        <div style={{ fontSize: '12px', color: '#667eea', marginTop: '4px' }}>⏱️ {test.turnaroundTime}</div>
                      </div>
                      <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#667eea' }}>₹{test.price}</div>
                    </div>
                    {selectedTest === test._id && (
                      <div style={{ fontSize: '12px', color: '#666', paddingTop: '8px', borderTop: '1px solid #eee' }}>
                        {test.description || 'Professional diagnostic test'}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Booking Form */}
          <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
            <h2 style={{ color: '#333', marginTop: '0', display: 'flex', alignItems: 'center', gap: '10px' }}>📅 Book Your Test</h2>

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

            {!selectedTest ? (
              <div style={{ background: '#f0f4ff', padding: '20px', borderRadius: '8px', textAlign: 'center', color: '#667eea' }}>
                <div style={{ fontSize: '32px', marginBottom: '10px' }}>👈</div>
                <strong>Select a test from the list to begin booking</strong>
              </div>
            ) : (
              <form onSubmit={handleBook} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                
                {/* Selected Test Info */}
                <div style={{ background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)', padding: '15px', borderRadius: '8px', border: '2px solid #667eea' }}>
                  <div style={{ fontSize: '14px', color: '#333' }}>
                    <strong>Selected Test:</strong><br />
                    🧪 {selectedTestData?.name}<br />
                    <span style={{ color: '#666', fontSize: '12px' }}>₹{selectedTestData?.price} • {selectedTestData?.turnaroundTime}</span>
                  </div>
                </div>

                {/* Date Selection */}
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>
                    📅 Select Date
                  </label>
                  <input 
                    type="date" 
                    value={formData.date} 
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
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

                {/* Time Slot Selection */}
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>
                    ⏰ Select Time Slot
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    {timeSlots.map((slot, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFormData({...formData, slot: slot.time})}
                        style={{
                          background: formData.slot === slot.time ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#f5f5f5',
                          color: formData.slot === slot.time ? 'white' : '#333',
                          border: formData.slot === slot.time ? 'none' : '2px solid #ddd',
                          padding: '12px',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: formData.slot === slot.time ? 'bold' : 'normal',
                          transition: 'all 0.3s ease',
                          fontSize: '13px'
                        }}
                        onMouseEnter={e => {
                          if (formData.slot !== slot.time) {
                            e.target.style.background = '#e8e8e8'
                          }
                        }}
                        onMouseLeave={e => {
                          if (formData.slot !== slot.time) {
                            e.target.style.background = '#f5f5f5'
                          }
                        }}
                      >
                        {slot.icon} {slot.time.split(' - ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Home Collection Checkbox */}
                <div style={{ background: '#f9f9f9', padding: '15px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <input 
                    type="checkbox" 
                    id="homeCollection"
                    checked={formData.homeCollection} 
                    onChange={(e) => setFormData({...formData, homeCollection: e.target.checked})}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                  <label htmlFor="homeCollection" style={{ cursor: 'pointer', flex: 1 }}>
                    <strong style={{ color: '#333' }}>🏠 Home Sample Collection</strong><br />
                    <span style={{ fontSize: '12px', color: '#666' }}>Sample will be collected from your home (₹99 extra)</span>
                  </label>
                </div>

                {/* Submit Button */}
                <button 
                  type="submit"
                  disabled={isLoading}
                  style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    border: 'none',
                    padding: '14px',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                    opacity: isLoading ? 0.7 : 1
                  }}
                  onMouseEnter={e => {
                    if (!isLoading) {
                      e.target.style.transform = 'translateY(-2px)'
                      e.target.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.6)'
                    }
                  }}
                  onMouseLeave={e => {
                    if (!isLoading) {
                      e.target.style.transform = 'translateY(0)'
                      e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)'
                    }
                  }}
                >
                  {isLoading ? '🔄 Booking...' : '✅ Confirm & Book Test'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Key Information */}
        <div style={{ background: 'rgba(255,255,255,0.95)', padding: '30px', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
          <h2 style={{ color: '#333', marginTop: '0', display: 'flex', alignItems: 'center', gap: '10px' }}>ℹ️ Important Information</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            
            <div>
              <h3 style={{ color: '#667eea', marginTop: '0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>📝</span> Before Sample Collection
              </h3>
              <ul style={{ margin: '0', paddingLeft: '20px', color: '#666', fontSize: '13px', lineHeight: '1.8' }}>
                <li>Fast 8-12 hours before fasting tests</li>
                <li>Avoid heavy exercise on collection day</li>
                <li>Stay hydrated</li>
                <li>Wear comfortable loose-fitting clothes</li>
                <li>Bring a valid ID and appointment confirmation</li>
              </ul>
            </div>

            <div>
              <h3 style={{ color: '#667eea', marginTop: '0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>📊</span> Reports & Results
              </h3>
              <ul style={{ margin: '0', paddingLeft: '20px', color: '#666', fontSize: '13px', lineHeight: '1.8' }}>
                <li>Reports available in 1-3 business days</li>
                <li>Digital reports sent to registered email</li>
                <li>Detailed analysis with reference range</li>
                <li>Consultation available with our doctors</li>
                <li>100% data confidentiality maintained</li>
              </ul>
            </div>

            <div>
              <h3 style={{ color: '#667eea', marginTop: '0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>🏥</span> Quality Assurance
              </h3>
              <ul style={{ margin: '0', paddingLeft: '20px', color: '#666', fontSize: '13px', lineHeight: '1.8' }}>
                <li>ISO 15189 accredited labs</li>
                <li>Latest diagnostic equipment</li>
                <li>Trained phlebotomists</li>
                <li>Strict quality control measures</li>
                <li>NABL approved pathologists</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
