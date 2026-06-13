import api from './axios'
import type { AuthResponse, LoginRequest, RegisterRequest } from '@/types'

// ⚠️ Auth endpoints TIDAK pakai ApiResponse wrapper — return langsung AuthResponse
export const authApi = {
  login(data: LoginRequest) {
    return api.post<AuthResponse>('/auth/login', data)
  },
  register(data: RegisterRequest) {
    return api.post<AuthResponse>('/auth/register', data)
  },
}
