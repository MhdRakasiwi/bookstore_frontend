import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { cartApi } from '@/api'
import type { CartResponse } from '@/types'

// ⚠️ CartResponse adalah FLAT item (bukan { id, items: [] })
// GET /carts mengembalikan CartResponse[] (array)
export const useCartStore = defineStore('cart', () => {
  // items = array flat CartResponse
  const items = ref<CartResponse[]>([])
  const loading = ref(false)

  const itemCount = computed(() => items.value.reduce((sum, i) => sum + i.quantity, 0))
  const totalAmount = computed(() => items.value.reduce((sum, i) => sum + i.subTotal, 0))

  async function fetchCart() {
    loading.value = true
    try {
      const { data } = await cartApi.getMyCart()
      // ApiResponse<CartResponse[]> → data.data
      items.value = data.data || []
    } catch {
      items.value = []
    } finally {
      loading.value = false
    }
  }

  async function addItem(bookId: number, quantity = 1) {
    const { data } = await cartApi.addOrUpdate({ bookId, quantity })
    // Refresh cart after add
    await fetchCart()
    return data.data
  }

  async function updateQuantity(cartItemId: number, quantity: number) {
    if (quantity <= 0) {
      await removeItem(cartItemId)
      return
    }
    await cartApi.updateQuantity(cartItemId, quantity)
    await fetchCart()
  }

  async function removeItem(cartItemId: number) {
    await cartApi.remove(cartItemId)
    items.value = items.value.filter(i => i.id !== cartItemId)
  }

  function clearCart() {
    items.value = []
  }

  return { items, loading, itemCount, totalAmount, fetchCart, addItem, updateQuantity, removeItem, clearCart }
})
