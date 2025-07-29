import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface User {
  id: string
  username: string
  email: string
  role: 'admin' | 'operator' | 'viewer'
  firstName?: string
  lastName?: string
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  
  // Actions
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => void
  refreshToken: () => Promise<string | null>
  setLoading: (loading: boolean) => void
  checkAuth: () => Promise<void>
}

interface LoginCredentials {
  username: string
  password: string
}

interface LoginResponse {
  user: User
  token: string
  refreshToken: string
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (credentials: LoginCredentials) => {
        set({ isLoading: true })
        try {
          // This will be replaced with actual API call
          const response = await mockLogin(credentials)
          
          set({
            user: response.user,
            token: response.token,
            isAuthenticated: true,
            isLoading: false
          })
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false
        })
        // Clear persisted state
        localStorage.removeItem('auth-storage')
      },

      refreshToken: async () => {
        const { token } = get()
        if (!token) return null

        try {
          // This will be replaced with actual API call
          const newToken = await mockRefreshToken(token)
          set({ token: newToken })
          return newToken
        } catch (error) {
          get().logout()
          throw error
        }
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading })
      },

      checkAuth: async () => {
        const { token } = get()
        if (!token) {
          set({ isAuthenticated: false, isLoading: false })
          return
        }

        set({ isLoading: true })
        try {
          // Verify token with backend
          const user = await mockVerifyToken(token)
          set({
            user,
            isAuthenticated: true,
            isLoading: false
          })
        } catch (error) {
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false
          })
        }
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
)

// Mock functions - these will be replaced with actual API calls
async function mockLogin(credentials: LoginCredentials): Promise<LoginResponse> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  if (credentials.username === 'admin' && credentials.password === 'admin123') {
    return {
      user: {
        id: '1',
        username: 'admin',
        email: 'admin@isp.com',
        role: 'admin',
        firstName: 'Admin',
        lastName: 'User'
      },
      token: 'mock-jwt-token',
      refreshToken: 'mock-refresh-token'
    }
  } else {
    throw new Error('Invalid credentials')
  }
}

async function mockRefreshToken(_token: string): Promise<string> {
  await new Promise(resolve => setTimeout(resolve, 500))
  return 'new-mock-jwt-token'
}

async function mockVerifyToken(_token: string): Promise<User> {
  await new Promise(resolve => setTimeout(resolve, 500))
  return {
    id: '1',
    username: 'admin',
    email: 'admin@isp.com',
    role: 'admin',
    firstName: 'Admin',
    lastName: 'User'
  }
} 