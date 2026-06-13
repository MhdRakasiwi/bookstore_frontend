<script setup lang="ts">
import { ref, computed } from 'vue'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import { useAuthStore } from '@/stores/auth'
import { useNotification } from '@/composables/useNotification'
import { formatCurrency } from '@/utils/formatters'
import type { BookResponse } from '@/types'
import { useRouter } from 'vue-router'

const props = defineProps<{ book: BookResponse }>()

const cartStore = useCartStore()
const wishlistStore = useWishlistStore()
const authStore = useAuthStore()
const router = useRouter()
const { success, error } = useNotification()

const isInWishlist = computed(() => wishlistStore.isInWishlist(props.book.id))
const isAddingToCart = ref(false)
const addedToCart = ref(false)

async function addToCart() {
  if (!authStore.isAuthenticated) {
    router.push('/login')
    return
  }
  
  if (isAddingToCart.value || addedToCart.value) return
  isAddingToCart.value = true
  
  try {
    await cartStore.addItem(props.book.id, 1)
    addedToCart.value = true
    setTimeout(() => { addedToCart.value = false }, 2000)
    success('Keranjang Diperbarui', `1x ${props.book.title} ditambahkan.`)
  } catch (err: any) {
    error('Gagal', err.response?.data?.message || 'Gagal menambahkan ke keranjang')
  } finally {
    isAddingToCart.value = false
  }
}

async function toggleWishlist() {
  if (!authStore.isAuthenticated) {
    router.push('/login')
    return
  }
  
  try {
    if (isInWishlist.value) {
      await wishlistStore.removeItem(props.book.id)
    } else {
      await wishlistStore.addItem(props.book.id)
      success('Wishlist Diperbarui', `${props.book.title} ditambahkan ke wishlist.`)
    }
  } catch (err: any) {
    error('Gagal', err.response?.data?.message || 'Gagal memperbarui wishlist')
  }
}
</script>

<template>
  <div class="card relative flex flex-col group h-full bg-white transition-shadow duration-200 hover:shadow-md hover:border-[#0056A3]">
    
    <!-- ── Cover Image ── -->
    <RouterLink :to="`/books/${book.id}`" class="block relative overflow-hidden aspect-[3/4] bg-gray-100 shrink-0 border-b border-gray-100">
      <img 
        v-if="book.coverImage" 
        :src="book.coverImage" 
        :alt="book.title"
        class="w-full h-full object-cover" 
      />
      <div v-else class="w-full h-full flex flex-col items-center justify-center text-gray-400">
        <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      </div>

      <!-- Out of Stock Overlay -->
      <div v-if="book.stock === 0" class="absolute inset-0 bg-white/70 backdrop-blur-[2px] flex items-center justify-center">
        <span class="bg-gray-900 text-white text-[11px] font-bold px-3 py-1 rounded">HABIS</span>
      </div>
    </RouterLink>

    <!-- Wishlist Button (Absolute top right over image) -->
    <button 
      @click.prevent="toggleWishlist" 
      class="absolute top-2 right-2 p-1.5 rounded-full bg-white/80 hover:bg-white text-gray-500 hover:text-red-500 transition-colors shadow-sm"
    >
      <svg class="w-4 h-4" :fill="isInWishlist ? 'currentColor' : 'none'" :class="isInWishlist ? 'text-red-500' : ''" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    </button>

    <!-- ── Content ── -->
    <div class="p-3 flex flex-col flex-1">
      
      <!-- Author -->
      <p class="text-[11px] text-gray-500 mb-1 truncate">{{ book.authorName }}</p>

      <!-- Title -->
      <RouterLink :to="`/books/${book.id}`" class="block mb-2 flex-1 group-hover:text-[#0056A3] transition-colors">
        <h3 class="font-medium text-[13px] leading-snug line-clamp-2 text-gray-900 min-h-[2.8em]">
          {{ book.title }}
        </h3>
      </RouterLink>
      
      <!-- Price & Action -->
      <div class="mt-auto flex items-center justify-between gap-2">
        <span class="font-bold text-[14px] text-gray-900 shrink-0">{{ formatCurrency(book.price) }}</span>
        
        <button 
          v-if="book.stock > 0"
          @click.prevent="addToCart"
          class="flex items-center justify-center h-8 w-8 rounded bg-blue-50 text-[#0056A3] hover:bg-[#0056A3] hover:text-white transition-colors shrink-0"
          :disabled="isAddingToCart"
        >
          <Transition name="fade" mode="out-in">
            <!-- Loading -->
            <svg v-if="isAddingToCart" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <!-- Added (Checkmark) -->
            <svg v-else-if="addedToCart" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" /></svg>
            <!-- Default (Cart icon) -->
            <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
          </Transition>
        </button>
      </div>
    </div>
  </div>
</template>
