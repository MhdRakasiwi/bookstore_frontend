import api from './axios'
import type { ApiResponse, PageResponse, OrderResponse, CheckoutRequest, CheckoutResponse } from '@/types'

export const ordersApi = {
  // GET /orders — user melihat pesanan sendiri, admin melihat semua
  getAll() {
    return api.get<ApiResponse<OrderResponse[]>>('/orders')
  },

  getById(id: number) {
    return api.get<ApiResponse<OrderResponse>>(`/orders/${id}`)
  },

  search(params?: Record<string, any>) {
    return api.get<ApiResponse<PageResponse<OrderResponse>>>('/orders/search', { params })
  },

  autocomplete(query: string) {
    return api.get<ApiResponse<string[]>>('/orders/autocomplete', { params: { query } })
  },

  // ✅ CHECKOUT — satu endpoint yang mengembalikan order + payment + snapToken sekaligus
  // Tidak perlu call payment terpisah!
  checkout(data: CheckoutRequest) {
    return api.post<ApiResponse<CheckoutResponse>>('/orders/checkout', data)
  },

  // Copy item pesanan lama ke keranjang aktif
  repeatOrder(id: number) {
    return api.post<ApiResponse<void>>(`/orders/${id}/repeat`)
  },

  // Download PDF invoice
  getInvoiceUrl(id: number) {
    return `${api.defaults.baseURL}/orders/${id}/invoice`
  },

  downloadInvoice(id: number) {
    return api.get(`/orders/${id}/invoice`, { responseType: 'blob' })
  },

  // Admin: update status pesanan
  updateStatus(id: number, data: { status: string }) {
    return api.patch<ApiResponse<OrderResponse>>(`/orders/${id}`, data)
  },

  delete(id: number) {
    return api.delete<ApiResponse<void>>(`/orders/${id}`)
  },
}
