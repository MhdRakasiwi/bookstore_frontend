<script setup lang="ts">
import { ref } from 'vue'
import type { CartResponse } from '@/types'
import { formatCurrency } from '@/utils/formatters'
import { useCartStore } from '@/stores/cart'
import { useNotification } from '@/composables/useNotification'

interface Props {
  item: CartResponse
}

const props = defineProps<Props>()
const cartStore = useCartStore()
const { error } = useNotification()
const updating = ref(false)

async function updateQuantity(qty: number) {
  if (qty < 1) return
  updating.value = true
  try {
    await cartStore.updateQuantity(props.item.id, qty)
  } catch {
    error('Gagal', 'Tidak dapat memperbarui kuantitas')
  } finally {
    updating.value = false
  }
}

async function remove() {
  updating.value = true
  try {
    await cartStore.removeItem(props.item.id)
  } catch {
    error('Gagal', 'Tidak dapat menghapus item')
  } finally {
    updating.value = false
  }
}
</script>

<template>
  <div class="flex items-start gap-4 p-4 rounded-xl bg-[#EDE2C8]/50 border border-[#E0D0AC]/50 transition-all duration-200 hover:border-[#E0D0AC]/50">
    <!-- Cover -->
    <RouterLink :to="`/books/${item.bookId}`" class="flex-shrink-0">
      <img
        v-if="item.bookCover"
        :src="item.bookCover"
        :alt="item.bookTitle"
        class="w-16 h-22 object-cover rounded-lg"
      />
      <div v-else class="w-16 h-22 bg-[#E0D0AC] rounded-lg flex items-center justify-center">
        <svg class="w-6 h-6 text-[#A97C55]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      </div>
    </RouterLink>

    <!-- Info -->
    <div class="flex-1 min-w-0">
      <RouterLink :to="`/books/${item.bookId}`">
        <h4 class="text-sm font-semibold text-[#3A2A1E] hover:text-[#8B2121] transition-colors line-clamp-2">{{ item.bookTitle }}</h4>
      </RouterLink>
      <p class="text-sm font-medium text-[#8B2121] mt-1.5">{{ formatCurrency(item.unitPrice) }}</p>
    </div>

    <!-- Quantity + Subtotal + Delete -->
    <div class="flex flex-col items-end gap-3">
      <!-- Quantity control -->
      <div class="flex items-center gap-1 bg-[#FAF6EE] border border-[#E0D0AC] rounded-lg p-0.5">
        <button
          @click="updateQuantity(item.quantity - 1)"
          :disabled="updating || item.quantity <= 1"
          class="w-7 h-7 rounded flex items-center justify-center text-[#8A5E35] hover:bg-[#E0D0AC] hover:text-[#3A2A1E] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />
          </svg>
        </button>
        <span class="w-8 text-center text-sm font-semibold text-[#3A2A1E]">{{ item.quantity }}</span>
        <button
          @click="updateQuantity(item.quantity + 1)"
          :disabled="updating"
          class="w-7 h-7 rounded flex items-center justify-center text-[#8A5E35] hover:bg-[#E0D0AC] hover:text-[#3A2A1E] disabled:opacity-40 transition-colors"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      <p class="text-sm font-bold text-[#3A2A1E]">{{ formatCurrency(item.subTotal) }}</p>

      <!-- Delete -->
      <button
        @click="remove"
        :disabled="updating"
        class="text-[#A97C55] hover:text-red-400 transition-colors p-1 rounded-lg hover:bg-red-500/10"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  </div>
</template>
