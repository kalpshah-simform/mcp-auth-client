import { create } from 'zustand'
import { authApi } from '../api/auth.api'
import { profileApi } from '../api/profile.api'
import type { ApiError, UserInfo } from '../api/types'

type AuthStatus = 'unknown' | 'checking' | 'authenticated' | 'guest'

type AuthState = {
  status: AuthStatus
  user: UserInfo | null
  bootstrap: () => Promise<void>
  loginAndLoadProfile: (email: string, password: string) => Promise<void>
  logoutAndClear: () => Promise<void>
  refreshProfile: () => Promise<void>
}

function isUnauthorized(error: unknown): boolean {
  return (error as ApiError)?.status === 401
}

export const useAuthStore = create<AuthState>((set) => ({
  status: 'unknown',
  user: null,

  async bootstrap() {
    set({ status: 'checking' })

    try {
      const profile = await profileApi.getProfile()
      set({ status: 'authenticated', user: profile.data })
      return
    } catch (error) {
      if (!isUnauthorized(error)) {
        set({ status: 'guest', user: null })
        return
      }
    }

    try {
      await authApi.refreshSession()
      const profile = await profileApi.getProfile()
      set({ status: 'authenticated', user: profile.data })
    } catch {
      set({ status: 'guest', user: null })
    }
  },

  async loginAndLoadProfile(email, password) {
    await authApi.login(email, password)
    const profile = await profileApi.getProfile()
    set({ status: 'authenticated', user: profile.data })
  },

  async refreshProfile() {
    const profile = await profileApi.getProfile()
    set({ status: 'authenticated', user: profile.data })
  },

  async logoutAndClear() {
    try {
      await authApi.logout()
    } finally {
      set({ status: 'guest', user: null })
    }
  },
}))

export type { AuthStatus }
