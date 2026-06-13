<script setup lang="ts">
import { onMounted } from 'vue'
import { useWishlistStore } from '@/stores/wishlist'
import { useCartStore } from '@/stores/cart'
import { useNotification } from '@/composables/useNotification'
import { formatCurrency } from '@/utils/formatters'
import { RouterLink } from 'vue-router'

const wishlistStore = useWishlistStore()
const cartStore = useCartStore()
const { success, error } = useNotification()

onMounted(() => wishlistStore.fetchWishlist())

async function moveToCart(bookId: number) {
  try {
    await cartStore.addItem(bookId, 1)
    await wishlistStore.removeItem(bookId)
    success('Dipindahkan ke keranjang!')
  } catch { error('Gagal', 'Tidak dapat memindahkan item') }
}

async function removeFromWishlist(bookId: number) {
  try {
    await wishlistStore.removeItem(bookId)
    success('Dihapus dari wishlist')
  } catch { error('Gagal', 'Tidak dapat menghapus item') }
}
</script>

<template>
  <div class="bg-gray-50 min-h-screen py-10">
    <div class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
      <h1 class="text-2xl font-bold text-gray-900 mb-8">Wishlist Saya</h1>

      <div v-if="wishlistStore.loading" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <div v-for="i in 5" :key="i" class="rounded-lg bg-gray-200 animate-pulse aspect-[3/4]" />
      </div>

      <div v-else-if="wishlistStore.items.length === 0" class="text-center py-24 bg-white rounded-lg border border-gray-200">
        <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg class="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
        </div>
        <h3 class="text-xl font-bold text-gray-900 mb-2">Wishlist kamu masih kosong</h3>
        <p class="text-gray-500 mb-8 max-w-sm mx-auto text-sm">Simpan buku-buku incaranmu di sini agar tidak lupa!</p>
        <RouterLink to="/books" class="btn btn-primary !px-8 !py-3">Jelajahi Buku</RouterLink>
      </div>

      <div v-else class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <div v-for="item in wishlistStore.items" :key="item.id" class="card relative flex flex-col group h-full bg-white transition-shadow duration-200 hover:shadow-md hover:border-[#0056A3]">
          
          <RouterLink :to="`/books/${item.bookId}`" class="block relative overflow-hidden aspect-[3/4] bg-gray-100 shrink-0 border-b border-gray-100">
            <img v-if="item.bookCover" :src="item.bookCover" :alt="item.bookTitle" class="w-full h-full object-cover" />
            <div v-else class="w-full h-full flex flex-col items-center justify-center text-gray-400">
              <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
          </RouterLink>
          
          <button @click="removeFromWishlist(item.bookId)" class="absolute top-2 right-2 p-1.5 rounded-full bg-white/80 hover:bg-white text-red-500 hover:text-red-600 transition-colors shadow-sm" title="Hapus dari Wishlist">
            <svg class="w-4 h-4" fill="currentColor" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
          </button>

          <div class="p-3 flex flex-col flex-1">
            <RouterLink :to="`/books/${item.bookId}`" class="block mb-2 flex-1 group-hover:text-[#0056A3] transition-colors">
              <h3 class="font-medium text-[13px] leading-snug line-clamp-2 text-gray-900 min-h-[2.8em]">{{ item.bookTitle }}</h3>
            </RouterLink>
            
            <div class="mt-auto flex flex-col gap-3">
              <span class="font-bold text-[14px] text-gray-900">{{ formatCurrency(item.bookPrice) }}</span>
              <button @click="moveToCart(item.bookId)" class="w-full py-1.5 border border-[#0056A3] text-[#0056A3] hover:bg-[#0056A3] hover:text-white text-xs font-bold rounded transition-colors flex items-center justify-center gap-1">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                + Keranjang
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
