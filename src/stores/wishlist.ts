import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { wishlistApi } from '@/api'
import type { WishlistResponse } from '@/types'

export const useWishlistStore = defineStore('wishlist', () => {
  const items = ref<WishlistResponse[]>([])
  const loading = ref(false)

  // Check apakah buku ada di wishlist berdasarkan bookId
  const isInWishlist = computed(() => (bookId: number) =>
    items.value.some(i => i.bookId === bookId)
  )

  // Dapatkan wishlist item ID berdasarkan bookId (untuk delete)
  function getWishlistItemId(bookId: number): number | undefined {
    return items.value.find(i => i.bookId === bookId)?.id
  }

  async function fetchWishlist() {
    loading.value = true
    try {
      const { data } = await wishlistApi.getMyWishlist()
      // ApiResponse<WishlistResponse[]> → data.data
      items.value = data.data || []
    } catch {
      items.value = []
    } finally {
      loading.value = false
    }
  }

  async function addItem(bookId: number) {
    if (isInWishlist.value(bookId)) return
    const { data } = await wishlistApi.add({ bookId })
    items.value.push(data.data)
  }

  async function removeItem(bookId: number) {
    const itemId = getWishlistItemId(bookId)
    if (!itemId) return
    // DELETE menggunakan wishlist item ID (bukan bookId)
    await wishlistApi.remove(itemId)
    items.value = items.value.filter(i => i.bookId !== bookId)
  }

  async function toggleWishlist(bookId: number) {
    if (isInWishlist.value(bookId)) {
      await removeItem(bookId)
    } else {
      await addItem(bookId)
    }
  }
  function clearWishlist() {
    items.value = []
  }

  return { items, loading, isInWishlist, fetchWishlist, addItem, removeItem, toggleWishlist, clearWishlist }
})
