import { apiClient } from './client'
import type { ApiMessageOnly, ProfileResponse } from './types'

export const profileApi = {
  getProfile(): Promise<ProfileResponse> {
    return apiClient.get<ProfileResponse>('/api/v1/user/profile')
  },

  updateProfile(first_name: string, last_name: string): Promise<ApiMessageOnly> {
    return apiClient.put<ApiMessageOnly>('/api/v1/user/profile', {
      first_name,
      last_name,
    })
  },
}
