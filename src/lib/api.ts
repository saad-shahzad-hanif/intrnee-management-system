import axios from 'axios'

// Axios is used to model a production API layer.
// Use environment variable or fallback to Railway in production, localhost in dev
const getBaseURL = () => {
  // If VITE_API_BASE_URL is set, use it
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  // Default to Railway in production, localhost in development
  if (!import.meta.env.DEV) {
    return 'https://intrnee-management-system-production.up.railway.app/api';
  }
  return 'http://localhost:5000/api';
};

export const api = axios.create({
  baseURL: getBaseURL(),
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

