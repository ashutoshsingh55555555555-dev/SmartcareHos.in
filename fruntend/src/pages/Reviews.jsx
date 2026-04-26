import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function Reviews() {
  const [list, setList] = useState([])
  const [form, setForm] = useState({ targetType: 'doctor', targetId: '', rating: 5, comment: '' })
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

  useEffect(() => {
    fetchReviews()
  }, [])

  const fetchReviews = async () => {
    try {
      const res = await axios.get(`${API}/reviews/list`)
      setList(res.data || [])
    } catch (err) {
      console.error(err)
      setList([])
    }
  }

  const renderStars = (rating) => {
    return (
      <div style={{ display: 'flex', gap: '4px' }}>
        {[1, 2, 3, 4, 5].map(star => (
          <span key={star} style={{ fontSize: '18px', color: star <= rating ? '#ffc107' : '#ddd' }}>
            ★
          </span>
        ))}
      </div>
    )
  }

  const submit = async () => {
    if (!form.targetId.trim() || !form.comment.trim()) {
      setError('⚠️ Please fill in all fields')
      setTimeout(() => setError(''), 3000)
      return
    }

    setIsLoading(true)
    try {
      const token = localStorage.getItem('token')
      const headers = token ? { Authorization: `Bearer ${token}` } : {}

      await axios.post(`${API}/reviews`, form, { headers })
      setSuccess('✅ Review submitted successfully!')
      setForm({ targetType: 'doctor', targetId: '', rating: 5, comment: '' })
      fetchReviews()
      setTimeout(() => setSuccess(''), 3000)
    } catch (e) {
      console.error(e)
      setError('⚠️ Error submitting review. Please try again.')
      setTimeout(() => setError(''), 3000)
    } finally {
      setIsLoading(false)
    }
  }

  const avgRating = list.length > 0 
    ? (list.reduce((sum, r) => sum + (r.rating || 0), 0) / list.length).toFixed(1)
    : 0

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px', paddingTop: '80px' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', color: 'white', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '42px', margin: '0 0 10px 0' }}>⭐ Reviews & Ratings</h1>
          <p style={{ fontSize: '16px', opacity: 0.95 }}>Share Your Experience • Help Others • Build Trust</p>
        </div>

        {/* Overall Rating Card */}
        <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', marginBottom: '40px', textAlign: 'center' }}>
          <h2 style={{ color: '#333', marginTop: '0' }}>📊 Overall Rating</h2>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px', marginBottom: '20px' }}>
            <div>
              <div style={{ fontSize: '64px', fontWeight: 'bold', color: '#667eea' }}>{avgRating}</div>
              <div style={{ fontSize: '14px', color: '#666' }}>out of 5.0</div>
            </div>
            <div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                {[1, 2, 3, 4, 5].map(star => (
                  <span key={star} style={{ fontSize: '48px', color: star <= Math.round(avgRating) ? '#ffc107' : '#ddd' }}>
                    ★
                  </span>
                ))}
              </div>
              <div style={{ fontSize: '14px', color: '#666' }}>Based on {list.length} review{list.length !== 1 ? 's' : ''}</div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px', marginBottom: '40px' }}>
          
          {/* Left: Submit Review Form */}
          <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
            <h2 style={{ color: '#333', marginTop: '0', display: 'flex', alignItems: 'center', gap: '10px' }}>✍️ Share Your Experience</h2>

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
              
              {/* Review Type */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>
                  🎯 Review Type
                </label>
                <select 
                  value={form.targetType}
                  onChange={e => setForm({ ...form, targetType: e.target.value })}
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
                  <option value="doctor">👨‍⚕️ Doctor</option>
                  <option value="hospital">🏥 Hospital</option>
                  <option value="lab">🔬 Lab</option>
                </select>
              </div>

              {/* Target ID */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>
                  🆔 Provider ID/Name
                </label>
                <input 
                  type="text"
                  placeholder="Enter doctor ID, hospital ID, or name"
                  value={form.targetId}
                  onChange={e => setForm({ ...form, targetId: e.target.value })}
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

              {/* Star Rating */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '12px' }}>
                  ⭐ Your Rating
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setForm({ ...form, rating: star })}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: '40px',
                        cursor: 'pointer',
                        color: star <= form.rating ? '#ffc107' : '#ddd',
                        transition: 'all 0.2s ease',
                        transform: star <= form.rating ? 'scale(1.1)' : 'scale(1)'
                      }}
                      onMouseEnter={e => {
                        e.target.style.transform = 'scale(1.2)'
                      }}
                      onMouseLeave={e => {
                        e.target.style.transform = star <= form.rating ? 'scale(1.1)' : 'scale(1)'
                      }}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>
                  💬 Your Review
                </label>
                <textarea 
                  placeholder="Share your experience... (minimum 10 characters)"
                  value={form.comment}
                  onChange={e => setForm({ ...form, comment: e.target.value })}
                  rows={5}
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
                  onFocus={e => e.target.style.borderColor = '#667eea'}
                  onBlur={e => e.target.style.borderColor = '#ddd'}
                />
                <div style={{ fontSize: '12px', color: '#999', marginTop: '5px', textAlign: 'right' }}>
                  {form.comment.length} characters
                </div>
              </div>

              {/* Submit Button */}
              <button 
                onClick={submit}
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
                {isLoading ? '⏳ Submitting...' : '📤 Submit Review'}
              </button>
            </div>
          </div>

          {/* Right: Stats */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Rating Distribution */}
            <div style={{ background: 'white', padding: '25px', borderRadius: '15px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
              <h3 style={{ color: '#333', marginTop: '0' }}>📈 Rating Distribution</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[5, 4, 3, 2, 1].map(star => {
                  const count = list.filter(r => r.rating === star).length
                  const percent = list.length > 0 ? (count / list.length * 100).toFixed(0) : 0
                  return (
                    <div key={star}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                        <span style={{ fontSize: '14px', fontWeight: 'bold' }}>
                          {'⭐'.repeat(star)}
                        </span>
                        <span style={{ fontSize: '12px', color: '#666' }}>{count} ({percent}%)</span>
                      </div>
                      <div style={{ background: '#e0e0e0', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ 
                          background: 'linear-gradient(90deg, #ffc107 0%, #ff9800 100%)',
                          height: '100%',
                          width: `${percent}%`,
                          transition: 'width 0.3s ease'
                        }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Review Guidelines */}
            <div style={{ background: 'rgba(255,255,255,0.95)', padding: '20px', borderRadius: '15px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
              <h3 style={{ color: '#333', marginTop: '0', display: 'flex', alignItems: 'center', gap: '8px' }}>💡 Guidelines</h3>
              <ul style={{ margin: '0', paddingLeft: '20px', color: '#666', fontSize: '12px', lineHeight: '1.8' }}>
                <li>Be honest and fair in your review</li>
                <li>Share specific experiences</li>
                <li>Avoid personal attacks or spam</li>
                <li>Rate based on your actual experience</li>
                <li>Help others make informed decisions</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Reviews List */}
        {list.length > 0 && (
          <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
            <h2 style={{ color: '#333', marginTop: '0', display: 'flex', alignItems: 'center', gap: '10px' }}>💬 Recent Reviews ({list.length})</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
              {list.map((r, idx) => (
                <div
                  key={idx}
                  style={{
                    background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
                    border: '2px solid #667eea33',
                    padding: '20px',
                    borderRadius: '12px',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateY(-4px)'
                    e.currentTarget.style.boxShadow = '0 8px 20px rgba(102, 126, 234, 0.2)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  {/* Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                    <div>
                      <div style={{ fontWeight: 'bold', color: '#333', fontSize: '15px' }}>
                        👤 {r.user?.name || 'Anonymous User'}
                      </div>
                      <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                        {r.targetType ? `${r.targetType.charAt(0).toUpperCase() + r.targetType.slice(1)}` : 'Service'} • {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'Just now'}
                      </div>
                    </div>
                    <div style={{ background: '#ffc107', color: 'white', padding: '6px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: 'bold' }}>
                      {r.rating} ⭐
                    </div>
                  </div>

                  {/* Stars */}
                  <div style={{ marginBottom: '12px' }}>
                    {renderStars(r.rating)}
                  </div>

                  {/* Comment */}
                  <div style={{ color: '#333', fontSize: '13px', lineHeight: '1.6', fontStyle: 'italic' }}>
                    "{r.comment}"
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {list.length === 0 && (
          <div style={{ background: 'rgba(255,255,255,0.95)', padding: '60px 30px', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', textAlign: 'center' }}>
            <div style={{ fontSize: '64px', marginBottom: '15px' }}>⭐</div>
            <h3 style={{ color: '#333', margin: '0 0 10px 0' }}>No Reviews Yet</h3>
            <p style={{ color: '#666', margin: '0', fontSize: '14px' }}>Be the first to share your experience and help others!</p>
          </div>
        )}
      </div>
    </div>
  )
}
