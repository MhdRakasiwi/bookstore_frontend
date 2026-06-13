import api from './axios'
import type { ApiResponse, PageResponse, UserResponse, AddressResponse, AddressRequest } from '@/types'

export const usersApi = {
  // User management (ADMIN)
  getAll() {
    return api.get<ApiResponse<UserResponse[]>>('/users')
  },
  getById(id: number) {
    return api.get<ApiResponse<UserResponse>>(`/users/${id}`)
  },
  search(params: Record<string, any>) {
    return api.get<ApiResponse<PageResponse<UserResponse>>>('/users/search', { params })
  },
  autocomplete(query: string) {
    return api.get<ApiResponse<string[]>>('/users/autocomplete', { params: { query } })
  },
  update(id: number, data: any) {
    return api.put<ApiResponse<UserResponse>>(`/users/${id}`, data)
  },
  patch(id: number, data: any) {
    return api.patch<ApiResponse<UserResponse>>(`/users/${id}`, data)
  },
  delete(id: number) {
    return api.delete<ApiResponse<void>>(`/users/${id}`)
  },

  // Address management — /addresses endpoint, uses JWT to identify user
  getAddresses() {
    return api.get<ApiResponse<AddressResponse[]>>('/addresses')
  },
  createAddress(data: AddressRequest) {
    return api.post<ApiResponse<AddressResponse>>('/addresses', data)
  },
  setDefaultAddress(id: number) {
    return api.put<ApiResponse<AddressResponse>>(`/addresses/${id}/default`)
  },
  deleteAddress(id: number) {
    return api.delete<ApiResponse<void>>(`/addresses/${id}`)
  },
}
