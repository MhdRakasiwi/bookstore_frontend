import api from './axios'
import type { ApiResponse, PageResponse, CategoryResponse, CategoryRequest } from '@/types'

export const categoriesApi = {
  getAll() {
    return api.get<ApiResponse<CategoryResponse[]>>('/categories')
  },
  getById(id: number) {
    return api.get<ApiResponse<CategoryResponse>>(`/categories/${id}`)
  },
  search(params?: Record<string, any>) {
    return api.get<ApiResponse<PageResponse<CategoryResponse>>>('/categories/search', { params })
  },
  autocomplete(query: string) {
    return api.get<ApiResponse<string[]>>('/categories/autocomplete', { params: { query } })
  },
  create(data: CategoryRequest) {
    return api.post<ApiResponse<CategoryResponse>>('/categories', data)
  },
  update(id: number, data: CategoryRequest) {
    return api.put<ApiResponse<CategoryResponse>>(`/categories/${id}`, data)
  },
  delete(id: number) {
    return api.delete<ApiResponse<void>>(`/categories/${id}`)
  },
}
