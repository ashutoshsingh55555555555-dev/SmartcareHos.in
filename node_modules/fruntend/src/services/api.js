import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
})

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = \Bearer \\
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

const cache = new Map()
const CACHE_DURATION = 5 * 60 * 1000

export const apiService = {
  login: (email, password) => apiClient.post('/auth/login', { email, password }),
  register: (userData) => apiClient.post('/auth/register', userData),
  getDoctors: async (params = {}) => {
    const key = \/doctors\\
    const cached = cache.get(key)
    if (cached && Date.now() - cached.time < CACHE_DURATION) return cached.data
    const response = await apiClient.get('/doctors', { params })
    cache.set(key, { data: response, time: Date.now() })
    return response
  },
  getAppointments: async (params = {}) => {
    const key = \/appointments\\
    const cached = cache.get(key)
    if (cached && Date.now() - cached.time < CACHE_DURATION) return cached.data
    const response = await apiClient.get('/appointments', { params })
    cache.set(key, { data: response, time: Date.now() })
    return response
  },
  bookAppointment: (data) => apiClient.post('/appointments/book', data),
  checkSymptoms: (symptoms, language = 'en') => apiClient.post('/ai/symptom-check', { symptoms, language }),
}

export default apiClient
