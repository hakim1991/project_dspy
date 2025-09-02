import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api } from '@/lib/api'
import { User } from '@/types'

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, confirmPassword: string, nomComplet?: string) => Promise<void>
  logout: () => void
  setUser: (user: User) => void
  checkAuth: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,

      login: async (email: string, password: string) => {
        try {
          set({ isLoading: true })
          const response = await api.post('/api/profils/login', { email, password })
          const { access_token } = response.data
          
          localStorage.setItem('auth_token', access_token)
          set({ token: access_token, isAuthenticated: true })
          
          await get().checkAuth()
        } catch (error) {
          throw error
        } finally {
          set({ isLoading: false })
        }
      },

      register: async (email: string, password: string, confirmPassword: string, nomComplet?: string) => {
        try {
          set({ isLoading: true })
          await api.post('/api/profils/register', {
            email,
            password,
            confirm_password: confirmPassword,
            nom_complet: nomComplet
          })
          
          await get().login(email, password)
        } catch (error) {
          throw error
        } finally {
          set({ isLoading: false })
        }
      },

      logout: () => {
        localStorage.removeItem('auth_token')
        set({ user: null, token: null, isAuthenticated: false })
      },

      setUser: (user: User) => {
        set({ user })
      },

      checkAuth: async () => {
        try {
          const token = localStorage.getItem('auth_token')
          if (!token) {
            set({ isAuthenticated: false })
            return
          }

          const response = await api.get('/api/profils/me')
          set({ 
            user: response.data, 
            token, 
            isAuthenticated: true 
          })
        } catch (error) {
          localStorage.removeItem('auth_token')
          set({ user: null, token: null, isAuthenticated: false })
        }
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        token: state.token,
        user: state.user 
      }),
    }
  )
)