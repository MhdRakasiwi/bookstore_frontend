import api from './axios'
import type { ApiResponse, WishlistResponse, WishlistRequest } from '@/types'

// ⚠️ Base URL: /wishlists (bukan /wishlist)
// ⚠️ DELETE menggunakan wishlist item ID (bukan bookId)
export const wishlistApi = {
  getMyWishlist() {
    return api.get<ApiResponse<WishlistResponse[]>>('/wishlists')
  },

  add(data: WishlistRequest) {
    return api.post<ApiResponse<WishlistResponse>>('/wishlists', data)
  },

  // id = wishlist item ID (bukan bookId)
  remove(wishlistItemId: number) {
    return api.delete<ApiResponse<void>>(`/wishlists/${wishlistItemId}`)
  },
}
