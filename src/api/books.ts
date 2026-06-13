import api from './axios'
import type { ApiResponse, PageResponse, BookResponse, BookRequest, BookQueryParams } from '@/types'

export const booksApi = {
  // GET /books — semua buku (list, tanpa paginasi)
  getAll() {
    return api.get<ApiResponse<BookResponse[]>>('/books')
  },

  // GET /books/search — paginasi + filter
  // params: keyword, minPrice, maxPrice, authorId, categoryId, publisher, language, isbn
  // + Spring Pageable: page, size, sort
  search(params?: BookQueryParams) {
    return api.get<ApiResponse<PageResponse<BookResponse>>>('/books/search', { params })
  },

  getById(id: number) {
    return api.get<ApiResponse<BookResponse>>(`/books/${id}`)
  },

  create(data: BookRequest) {
    return api.post<ApiResponse<BookResponse>>('/books', data)
  },

  update(id: number, data: BookRequest) {
    return api.put<ApiResponse<BookResponse>>(`/books/${id}`, data)
  },

  delete(id: number) {
    return api.delete<ApiResponse<void>>(`/books/${id}`)
  },

  // Autocomplete untuk search bar
  autocomplete(query: string) {
    return api.get<ApiResponse<string[]>>('/books/autocomplete', { params: { query } })
  },

  getBestSellers(page = 0, size = 10) {
    return api.get<ApiResponse<PageResponse<BookResponse>>>('/books/best-sellers', { params: { page, size } })
  },

  getTrending(page = 0, size = 10) {
    return api.get<ApiResponse<PageResponse<BookResponse>>>('/books/trending', { params: { page, size } })
  },

  getFrequentlyBoughtTogether(id: number, page = 0, size = 5) {
    return api.get<ApiResponse<PageResponse<BookResponse>>>(`/books/${id}/frequently-bought-together`, { params: { page, size } })
  },

  getRecommendations(page = 0, size = 5) {
    return api.get<ApiResponse<PageResponse<BookResponse>>>('/books/recommendations', { params: { page, size } })
  },
}
