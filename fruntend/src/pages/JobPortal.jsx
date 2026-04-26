import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function JobPortal() {
  const [jobs, setJobs] = useState([])
  const [myApplications, setMyApplications] = useState([])
  const [showPostForm, setShowPostForm] = useState(false)
  const [formData, setFormData] = useState({ title: '', description: '', hospital: '1' })
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [hospitals, setHospitals] = useState([])
  const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    loadJobs()
    loadHospitals()
    if (user) loadMyApplications()
  }, [])

  const loadJobs = () => {
    axios.get(`${API}/jobs`)
      .then(r => setJobs(r.data))
      .catch(() => setJobs([]))
  }

  const loadHospitals = () => {
    axios.get(`${API}/hospitals`)
      .then(r => setHospitals(r.data))
      .catch(() => setHospitals([]))
  }

  const loadMyApplications = () => {
    const token = localStorage.getItem('token')
    if (!token) return
    
    const headers = { Authorization: `Bearer ${token}` }
    axios.get(`${API}/jobs/my-applications`, { headers })
      .then(r => setMyApplications(r.data))
      .catch(() => setMyApplications([]))
  }

  const apply = async (jobId) => {
    try {
      if (!user) {
        setError('⚠️ Please login to apply')
        setTimeout(() => setError(''), 3000)
        return
      }

      const token = localStorage.getItem('token')
      const headers = { Authorization: `Bearer ${token}` }

      setIsLoading(true)
      await axios.post(`${API}/jobs/apply/${jobId}`, {}, { headers })
      setSuccess('✅ Application submitted successfully!')
      loadMyApplications()
      setTimeout(() => setSuccess(''), 3000)
    } catch (e) {
      const errorMsg = e.response?.data?.message || e.message
      setError('⚠️ ' + errorMsg)
      setTimeout(() => setError(''), 3000)
    } finally {
      setIsLoading(false)
    }
  }

  const postJob = async (e) => {
    e.preventDefault()
    try {
      if (!user) {
        setError('⚠️ Please login to post a job')
        setTimeout(() => setError(''), 3000)
        return
      }

      if (!formData.title || !formData.hospital) {
        setError('⚠️ Please fill in all required fields')
        setTimeout(() => setError(''), 3000)
        return
      }

      const token = localStorage.getItem('token')
      const headers = { Authorization: `Bearer ${token}` }

      setIsLoading(true)
      await axios.post(`${API}/jobs/post`, formData, { headers })
      setSuccess('✅ Job posted successfully!')
      setFormData({ title: '', description: '', hospital: '1' })
      setShowPostForm(false)
      loadJobs()
      setTimeout(() => setSuccess(''), 3000)
    } catch (e) {
      const errorMsg = e.response?.data?.message || e.message
      setError('⚠️ ' + errorMsg)
      setTimeout(() => setError(''), 3000)
    } finally {
      setIsLoading(false)
    }
  }

  const hasApplied = (jobId) => {
    return myApplications.some(app => app.jobId === jobId)
  }

  const jobCategories = {
    'Doctor': '👨‍⚕️',
    'Nurse': '🏥',
    'Technician': '🔬',
    'Admin': '📋',
    'default': '💼'
  }

  const getCategoryEmoji = (title) => {
    for (const [key, emoji] of Object.entries(jobCategories)) {
      if (title.toLowerCase().includes(key.toLowerCase())) return emoji
    }
    return jobCategories.default
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px', paddingTop: '80px' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', color: 'white', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '42px', margin: '0 0 10px 0' }}>💼 Healthcare Jobs Portal</h1>
          <p style={{ fontSize: '16px', opacity: 0.95 }}>Find Your Perfect Position • Hire Top Talent • Build Your Team</p>
        </div>

        {/* Global Messages */}
        {success && (
          <div style={{ background: '#efe', border: '2px solid #8f8', color: '#0c0', padding: '12px', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', maxWidth: '1400px', margin: '0 auto 20px auto' }}>
            <span style={{ fontSize: '18px' }}>✅</span>
            <span>{success}</span>
          </div>
        )}

        {error && (
          <div style={{ background: '#fee', border: '2px solid #f88', color: '#c00', padding: '12px', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', maxWidth: '1400px', margin: '0 auto 20px auto' }}>
            <span style={{ fontSize: '18px' }}>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Stats Section */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '40px' }}>
          <div style={{ background: 'rgba(255,255,255,0.95)', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', textAlign: 'center' }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#667eea' }}>{jobs.length}</div>
            <div style={{ fontSize: '13px', color: '#666' }}>Active Positions</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.95)', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', textAlign: 'center' }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#667eea' }}>{myApplications.length}</div>
            <div style={{ fontSize: '13px', color: '#666' }}>My Applications</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.95)', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', textAlign: 'center' }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#667eea' }}>1000+</div>
            <div style={{ fontSize: '13px', color: '#666' }}>Healthcare Jobs</div>
          </div>
        </div>

        {/* Post Job Button */}
        {user && (
          <div style={{ marginBottom: '30px', textAlign: 'center' }}>
            <button 
              onClick={() => setShowPostForm(!showPostForm)}
              style={{
                background: 'white',
                color: '#667eea',
                padding: '14px 32px',
                border: '3px solid white',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '16px',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
              }}
              onMouseEnter={e => {
                e.target.style.background = '#f0f4ff'
                e.target.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={e => {
                e.target.style.background = 'white'
                e.target.style.transform = 'translateY(0)'
              }}
            >
              {showPostForm ? '❌ Cancel' : '✚ Post New Job Opening'}
            </button>
          </div>
        )}

        {/* Post Job Form */}
        {showPostForm && user && (
          <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', marginBottom: '40px' }}>
            <h2 style={{ color: '#333', marginTop: '0', display: 'flex', alignItems: 'center', gap: '10px' }}>📝 Post a New Job</h2>
            
            <form onSubmit={postJob} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              
              {/* Job Title */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>
                  💼 Job Title *
                </label>
                <input 
                  type="text" 
                  placeholder="e.g., Senior Doctor, Registered Nurse, Lab Technician"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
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

              {/* Hospital */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>
                  🏥 Hospital *
                </label>
                <select 
                  value={formData.hospital}
                  onChange={(e) => setFormData({...formData, hospital: e.target.value})}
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
                  {hospitals.map(h => <option key={h._id} value={h._id}>{h.name}</option>)}
                </select>
              </div>

              {/* Description */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>
                  📋 Job Description
                </label>
                <textarea 
                  placeholder="Include key responsibilities, qualifications, and requirements..."
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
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
                onMouseEnter={e => !isLoading && (e.target.style.transform = 'translateY(-2px)')}
                onMouseLeave={e => !isLoading && (e.target.style.transform = 'translateY(0)')}
              >
                {isLoading ? '⏳ Posting...' : '📤 Post Job'}
              </button>
            </form>
          </div>
        )}

        {/* Available Positions */}
        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ color: 'white', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>📌 Available Positions ({jobs.length})</h2>
          
          {jobs.length === 0 ? (
            <div style={{ background: 'rgba(255,255,255,0.95)', padding: '60px 30px', borderRadius: '15px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', textAlign: 'center' }}>
              <div style={{ fontSize: '48px', marginBottom: '15px' }}>🔍</div>
              <h3 style={{ color: '#333', margin: '0 0 10px 0' }}>No Active Positions</h3>
              <p style={{ color: '#666', margin: '0' }}>Check back soon for exciting healthcare opportunities!</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
              {jobs.map(job => (
                <div
                  key={job._id}
                  style={{
                    background: 'white',
                    padding: '20px',
                    borderRadius: '12px',
                    boxShadow: '0 8px 20px rgba(0,0,0,0.1)',
                    border: hasApplied(job._id) ? '3px solid #667eea' : '2px solid transparent',
                    transition: 'all 0.3s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateY(-4px)'
                    e.currentTarget.style.boxShadow = '0 12px 30px rgba(102, 126, 234, 0.2)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.1)'
                  }}
                >
                  {/* Job Header */}
                  <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', gap: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                      <div style={{ fontSize: '32px' }}>{getCategoryEmoji(job.title)}</div>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ color: '#333', margin: '0 0 4px 0', fontSize: '16px' }}>{job.title}</h3>
                        <p style={{ color: '#666', margin: '0', fontSize: '13px' }}>🏥 {job.hospitalName}</p>
                      </div>
                    </div>
                    {hasApplied(job._id) && (
                      <div style={{ background: '#667eea', color: 'white', padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                        ✓ Applied
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  {job.description && (
                    <p style={{ color: '#555', margin: '0', fontSize: '13px', lineHeight: '1.5' }}>
                      {job.description.length > 120 ? job.description.substring(0, 120) + '...' : job.description}
                    </p>
                  )}

                  {/* Footer */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #eee', paddingTop: '12px' }}>
                    <div style={{ fontSize: '12px', color: '#999' }}>
                      👥 {job.applicants || 0} applicant{job.applicants !== 1 ? 's' : ''}
                    </div>
                    <button 
                      onClick={() => apply(job._id)}
                      disabled={hasApplied(job._id) || isLoading}
                      style={{
                        background: hasApplied(job._id) ? '#ddd' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: hasApplied(job._id) ? '#999' : 'white',
                        padding: '8px 16px',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: hasApplied(job._id) ? 'default' : 'pointer',
                        fontWeight: 'bold',
                        fontSize: '12px',
                        transition: 'all 0.3s',
                        whiteSpace: 'nowrap'
                      }}
                      onMouseEnter={e => !hasApplied(job._id) && (e.target.style.transform = 'translateY(-1px)')}
                      onMouseLeave={e => !hasApplied(job._id) && (e.target.style.transform = 'translateY(0)')}
                    >
                      {hasApplied(job._id) ? '✓ Applied' : 'Apply'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My Applications */}
        {user && myApplications.length > 0 && (
          <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
            <h2 style={{ color: '#333', marginTop: '0', display: 'flex', alignItems: 'center', gap: '10px' }}>📧 My Applications ({myApplications.length})</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '15px' }}>
              {myApplications.map(app => (
                <div 
                  key={app._id} 
                  style={{
                    padding: '15px',
                    background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
                    border: '2px solid #667eea33',
                    borderRadius: '8px',
                    borderLeft: '4px solid #667eea'
                  }}
                >
                  <p style={{ margin: '0 0 8px 0', fontWeight: 'bold', color: '#333', fontSize: '14px' }}>
                    {getCategoryEmoji(app.jobTitle)} {app.jobTitle}
                  </p>
                  <p style={{ margin: '0', fontSize: '12px', color: '#666' }}>
                    📅 Applied: {new Date(app.appliedAt).toLocaleDateString()}
                  </p>
                  <div style={{ marginTop: '8px', display: 'inline-block', background: '#667eea', color: 'white', padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold' }}>
                    ⏳ Pending Review
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
