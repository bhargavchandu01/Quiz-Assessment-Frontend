import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

const axiosClient = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT to every request if present
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('quiz_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Normalize errors so pages can read err.message / err.fieldErrors / err.status
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data
    const normalized = {
      status: error.response?.status || 0,
      message: data?.message || error.message || 'Something went wrong',
      error: data?.error || 'Error',
      fieldErrors: data?.fieldErrors || null,
    }

    // Session expired / invalid token — force re-login
    if (normalized.status === 401) {
      localStorage.removeItem('quiz_token')
      localStorage.removeItem('quiz_user')
    }

    return Promise.reject(normalized)
  }
)

export default axiosClient
