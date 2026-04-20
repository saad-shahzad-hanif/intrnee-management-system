import axios from 'axios'

// Axios is used to model a production API layer.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 10_000,
})

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export async function simulateRequest<T>(fn: () => T, delayMs = 350): Promise<T> {
  await new Promise((r) => setTimeout(r, delayMs))
  return fn()
}

