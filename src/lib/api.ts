import axios from 'axios'

// Axios is used to model a production API layer.
export const api = axios.create({
  baseURL: 'https://intrnee-management-system-production.up.railway.app', // Add your actual backend URL here
  timeout: 8_000,
  withCredentials: true,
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

