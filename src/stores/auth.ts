import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api'
import type { UserResponse, LoginRequest, RegisterRequest } from '@/types'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('token'))
  const user = ref<UserResponse | null>(
    JSON.parse(localStorage.getItem('user') || 'null')
  )

  const isAuthenticated = computed(() => !!token.value)
  const isAdmin = computed(() => user.value?.role === 'ROLE_ADMIN' || user.value?.role === 'ADMIN')

  async function login(credentials: LoginRequest) {
    // Auth endpoint returns AuthResponse DIRECTLY (no ApiResponse wrapper)
    const { data } = await authApi.login(credentials)
    token.value = data.token
    localStorage.setItem('token', data.token)

    try {
      const userData: UserResponse = {
        id: data.user?.id || 0,
        name: data.user?.name || data.user?.fullName || 'User',
        fullName: data.user?.fullName,
        email: data.user?.email || credentials.email,
        role: data.user?.role || 'USER',
        profilePicture: data.user?.profilePicture,
      }
      user.value = userData
      localStorage.setItem('user', JSON.stringify(userData))
    } catch {
      // fallback if error
    }
    return data
  }

  async function register(data: RegisterRequest) {
    // Auth endpoint returns AuthResponse DIRECTLY
    const res = await authApi.register(data)
    token.value = res.data.token
    localStorage.setItem('token', res.data.token)
    try {
      const userData: UserResponse = {
        id: res.data.user?.id || 0,
        name: res.data.user?.name || res.data.user?.fullName || data.name,
        fullName: res.data.user?.fullName,
        email: res.data.user?.email || data.email,
        role: res.data.user?.role || 'USER',
        profilePicture: res.data.user?.profilePicture,
      }
      user.value = userData
      localStorage.setItem('user', JSON.stringify(userData))
    } catch {}
    return res.data
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return { token, user, isAuthenticated, isAdmin, login, register, logout }
})
