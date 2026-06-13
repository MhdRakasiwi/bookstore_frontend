import api from './axios'
import type { ApiResponse, PageResponse, AuthorResponse, AuthorRequest } from '@/types'

export const authorsApi = {
  getAll() {
    return api.get<ApiResponse<AuthorResponse[]>>('/authors')
  },
  getById(id: number) {
    return api.get<ApiResponse<AuthorResponse>>(`/authors/${id}`)
  },
  search(params?: Record<string, any>) {
    return api.get<ApiResponse<PageResponse<AuthorResponse>>>('/authors/search', { params })
  },
  autocomplete(query: string) {
    return api.get<ApiResponse<string[]>>('/authors/autocomplete', { params: { query } })
  },
  create(data: AuthorRequest) {
    return api.post<ApiResponse<AuthorResponse>>('/authors', data)
  },
  update(id: number, data: AuthorRequest) {
    return api.put<ApiResponse<AuthorResponse>>(`/authors/${id}`, data)
  },
  delete(id: number) {
    return api.delete<ApiResponse<void>>(`/authors/${id}`)
  },
}
