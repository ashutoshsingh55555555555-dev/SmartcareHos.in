import React, { useState, useEffect, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import ErrorBoundary from './components/ErrorBoundary'
import ToastProvider from './components/Toast'
import LoadingSkeleton from './components/LoadingSkeleton'

const Home = React.lazy(() => import('./pages/Home'))
const Appointment = React.lazy(() => import('./pages/Appointment'))
const Emergency = React.lazy(() => import('./pages/Emergency'))
const BloodBank = React.lazy(() => import('./pages/BloodBank'))
const Pathology = React.lazy(() => import('./pages/Pathology'))
const JobPortal = React.lazy(() => import('./pages/JobPortal'))
const AISuggestions = React.lazy(() => import('./pages/AISuggestions'))
const Reviews = React.lazy(() => import('./pages/Reviews'))
const Login = React.lazy(() => import('./pages/Login'))
const Register = React.lazy(() => import('./pages/Register'))

const LoadingFallback = () => <LoadingSkeleton count={1} height='400px' />

export default function App() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  const handleLoginSuccess = (userData) => {
    setUser(userData)
  }

  return (
    <ErrorBoundary>
      <ToastProvider>
        <div className="app">
          <Navbar user={user} onLogout={handleLogout} />
          <main className="container">
            <Suspense fallback={<LoadingFallback />}>
              <Routes>
                <Route path="/" element={<Home user={user} />} />
                <Route path="/login" element={<Login onLoginSuccess={handleLoginSuccess} />} />
                <Route path="/register" element={<Register onRegisterSuccess={() => window.location.href = '/#/login'} />} />
                <Route path="/appointment" element={<Appointment />} />
                <Route path="/emergency" element={<Emergency />} />
                <Route path="/blood" element={<BloodBank />} />
                <Route path="/pathology" element={<Pathology />} />
                <Route path="/jobs" element={<JobPortal />} />
                <Route path="/ai" element={<AISuggestions />} />
                <Route path="/reviews" element={<Reviews />} />
              </Routes>
            </Suspense>
          </main>
        </div>
      </ToastProvider>
    </ErrorBoundary>
  )
}
