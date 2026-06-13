import api from './axios'
import type { ApiResponse, ReviewResponse, ReviewRequest } from '@/types'

// ⚠️ POST /reviews wajib kirim userId dan bookId secara eksplisit
// ⚠️ ReviewResponse tidak memiliki createdAt atau userName (pakai userFullName)
export const reviewsApi = {
  getAll() {
    return api.get<ApiResponse<ReviewResponse[]>>('/reviews')
  },
  getById(id: number) {
    return api.get<ApiResponse<ReviewResponse>>(`/reviews/${id}`)
  },
  search(params?: Record<string, any>) {
    return api.get<ApiResponse<any>>('/reviews/search', { params })
  },
  create(data: ReviewRequest) {
    return api.post<ApiResponse<ReviewResponse>>('/reviews', data)
  },
  update(id: number, data: Partial<ReviewRequest>) {
    return api.put<ApiResponse<ReviewResponse>>(`/reviews/${id}`, data)
  },
  delete(id: number) {
    return api.delete<ApiResponse<void>>(`/reviews/${id}`)
  },
}
