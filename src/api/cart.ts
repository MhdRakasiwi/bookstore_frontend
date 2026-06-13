import api from './axios'
import type { ApiResponse, CartResponse, CartRequest } from '@/types'

// ⚠️ Base URL: /carts (bukan /cart)
// ⚠️ GET /carts mengembalikan CartResponse[] (array flat item, bukan { items: [] })
// ⚠️ PUT /carts/{id} menggunakan query param ?quantity=N
export const cartApi = {
  // Ambil semua item keranjang milik user (flat array)
  getMyCart() {
    return api.get<ApiResponse<CartResponse[]>>('/carts')
  },

  // Tambah atau update item (jika bookId sudah ada, quantity ditambahkan)
  addOrUpdate(data: CartRequest) {
    return api.post<ApiResponse<CartResponse>>('/carts', data)
  },

  // Update quantity item tertentu via query param
  updateQuantity(cartItemId: number, quantity: number) {
    return api.put<ApiResponse<CartResponse>>(`/carts/${cartItemId}`, null, {
      params: { quantity }
    })
  },

  // Hapus item dari keranjang
  remove(cartItemId: number) {
    return api.delete<ApiResponse<void>>(`/carts/${cartItemId}`)
  },
}
