import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api, ApiError, type AuthUser } from '@/lib/api'

interface AuthState {
  token: string | null
  user: AuthUser | null
  isLoading: boolean
  error: string | null
  register: (data: { username: string; email: string; password: string }) => Promise<void>
  login: (login: string, password: string) => Promise<void>
  logout: () => void
  clearError: () => void
  hydrate: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isLoading: false,
      error: null,

      clearError: () => set({ error: null }),

      register: async (data) => {
        set({ isLoading: true, error: null })
        try {
          const { token, user } = await api.register(data)
          set({ token, user, isLoading: false })
        } catch (err) {
          set({
            isLoading: false,
            error: err instanceof ApiError ? err.message : 'Registration failed',
          })
          throw err
        }
      },

      login: async (login, password) => {
        set({ isLoading: true, error: null })
        try {
          const { token, user } = await api.login({ login, password })
          set({ token, user, isLoading: false })
        } catch (err) {
          set({
            isLoading: false,
            error: err instanceof ApiError ? err.message : 'Login failed',
          })
          throw err
        }
      },

      logout: () => set({ token: null, user: null, error: null }),

      hydrate: async () => {
        const { token } = get()
        if (!token) return
        try {
          const { user } = await api.me(token)
          set({ user })
        } catch {
          set({ token: null, user: null })
        }
      },
    }),
    {
      name: 'nurse-auth',
      partialize: (state) => ({ token: state.token, user: state.user }),
    }
  )
)

export const useIsAuthenticated = () => useAuthStore((s) => !!s.token && !!s.user)

export const useIsAdmin = () => useAuthStore((s) => !!s.user?.is_admin)
