import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User } from '../types'

interface AuthState {
  user: User | null
  token: string | null
  login: (user: User, token: string) => void
  logout: () => void
  setUser: (user: User | null) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      login: (user, token) => {
        localStorage.setItem('admin-token', token)
        set({ user, token })
      },
      logout: () => {
        localStorage.removeItem('admin-token')
        set({ user: null, token: null })
        window.location.href = '/login'
      },
      setUser: (user) => set({ user }),
    }),
    { name: 'admin-auth', partialize: (s) => ({ user: s.user, token: s.token }) }
  )
)
