import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Role, User } from '../types'
import { api } from '../lib/api'

type SignupData = {
  name: string
  email: string
  password: string
  role: Role
  university?: string
  program?: string
  organization?: string
  profilePicture?: string
}

type AuthState = {
  currentUser: User | null
  login: (args: { email: string; password: string; role: Role }) => Promise<{ ok: true } | { ok: false; error: string }>
  signup: (args: SignupData) => Promise<{ ok: true } | { ok: false; error: string }>
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      login: async ({ email, password, role }) => {
        try {
          const response = await api.post('/auth/login', { email, password, role })
          const { token, user } = response.data
          localStorage.setItem('token', token)
          set({ currentUser: user })
          return { ok: true }
        } catch (error: any) {
          return { ok: false, error: error.response?.data?.error || 'Login failed' }
        }
      },
      signup: async (signupData) => {
        try {
          const { name, email, password, role, university, program, organization, profilePicture } = signupData
          await api.post('/auth/register', { 
            name, 
            email, 
            password, 
            role, 
            university, 
            program, 
            organization, 
            profilePicture 
          })
          // After signup, login automatically
          return get().login({ email, password, role })
        } catch (error: any) {
          return { ok: false, error: error.response?.data?.error || 'Signup failed' }
        }
      },
      logout: () => {
        localStorage.removeItem('token')
        set({ currentUser: null })
      },
    }),
    { name: 'ims_auth_v1' },
  ),
)


