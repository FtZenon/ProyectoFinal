import axios from 'axios'

const API_URL = 'http://127.0.0.1:8000'

const api = axios.create({
  baseURL: API_URL,
})

// Agregar token automáticamente a cada request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Si el token expira, redirigir al login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth
export const login = (username: string, password: string) => {
  const formData = new FormData()
  formData.append('username', username)
  formData.append('password', password)
  return api.post('/auth/login', formData)
}

export const register = (data: {
  username: string
  email: string
  password: string
  role: string
}) => api.post('/auth/register', data)

// Pacientes
export const getPatients = () => api.get('/patients/')
export const getPatient = (id: number) => api.get(`/patients/${id}`)
export const createPatient = (data: any) => api.post('/patients/', data)
export const updatePatient = (id: number, data: any) => api.put(`/patients/${id}`, data)
export const deletePatient = (id: number) => api.delete(`/patients/${id}`)
export const getPatientConsultations = (id: number) => api.get(`/patients/${id}/consultations`)

// Predicción
export const predict = (data: any) => api.post('/predict/', data)
export const getPredictionHistory = () => api.get('/predict/history')