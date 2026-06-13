<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { booksApi } from '@/api'
import { useAuthStore } from '@/stores/auth'
import type { BookResponse } from '@/types'
import BookCard from '@/components/books/BookCard.vue'

const authStore = useAuthStore()

const bestSellers = ref<BookResponse[]>([])
const trending = ref<BookResponse[]>([])
const recommendations = ref<BookResponse[]>([])
const loadingBestSellers = ref(true)
const loadingTrending = ref(true)
const loadingRecommendations = ref(true)

async function fetchBestSellers() {
  loadingBestSellers.value = true
  try {
    const res = await booksApi.getBestSellers(0, 10)
    bestSellers.value = res.data.data?.content || []
  } catch {
    bestSellers.value = []
  } finally {
    loadingBestSellers.value = false
  }
}

async function fetchTrending() {
  loadingTrending.value = true
  try {
    const res = await booksApi.getTrending(0, 10)
    trending.value = res.data.data?.content || []
  } catch {
    trending.value = []
  } finally {
    loadingTrending.value = false
  }
}

async function fetchRecommendations() {
  if (!authStore.isAuthenticated) {
    loadingRecommendations.value = false
    return
  }
  loadingRecommendations.value = true
  try {
    const res = await booksApi.getRecommendations(0, 6)
    recommendations.value = res.data.data?.content || []
  } catch {
    recommendations.value = []
  } finally {
    loadingRecommendations.value = false
  }
}

onMounted(() => {
  fetchBestSellers()
  fetchTrending()
  fetchRecommendations()
})
</script>

<template>
  <div class="bg-white pb-16">
    
    <!-- ── Hero Banner ── -->
    <div class="bg-white border-b border-gray-200">
      <div class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 flex flex-col md:flex-row items-center justify-between gap-10">
        <div class="flex-1 max-w-2xl">
          <span class="inline-block px-3 py-1 bg-blue-50 text-[#0056A3] text-xs font-bold rounded-full mb-4">
            PROMO BUKU TERBARU
          </span>
          <h1 class="text-3xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
            Pesta Buku Online <br class="hidden md:block"/>Diskon Hingga 50%
          </h1>
          <p class="text-gray-600 mb-8 text-lg">
            Temukan jutaan inspirasi dari koleksi buku terlengkap. Baca lebih banyak, bayar lebih hemat.
          </p>
          <div class="flex items-center gap-4">
            <RouterLink to="/books" class="btn btn-primary !px-8 !py-3">Mulai Belanja</RouterLink>
          </div>
        </div>
        <div class="flex-1 hidden md:flex justify-end relative">
          <div class="w-[480px] h-[300px] bg-gradient-to-br from-[#0056A3] to-blue-400 rounded-2xl shadow-lg flex items-center justify-center relative overflow-hidden">
            <div class="absolute inset-0 bg-white/10 flex gap-4 p-8 transform rotate-12 scale-110">
              <div class="w-1/3 bg-white/20 rounded shadow"></div>
              <div class="w-1/3 bg-white/30 rounded shadow -translate-y-6"></div>
              <div class="w-1/3 bg-white/20 rounded shadow"></div>
            </div>
            <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span class="text-white text-4xl font-bold opacity-80 rotate-[-12deg]">DISKON 50%</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ── Best Sellers ── -->
    <div class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mt-12">
      <div class="flex items-end justify-between mb-6">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">Buku Terlaris</h2>
          <p class="text-sm text-gray-500 mt-1">Pilihan terpopuler bulan ini dari berbagai kategori</p>
        </div>
        <RouterLink to="/books" class="text-sm font-bold text-[#0056A3] hover:underline">
          Lihat Semua
        </RouterLink>
      </div>

      <div v-if="loadingBestSellers" class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <div v-for="i in 5" :key="i" class="skeleton h-[320px] rounded-lg" />
      </div>

      <div v-else-if="bestSellers.length > 0" class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <BookCard v-for="book in bestSellers.slice(0, 5)" :key="book.id" :book="book" />
      </div>

      <div v-else class="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
        <p class="text-gray-500">Belum ada koleksi tersedia.</p>
      </div>
    </div>

    <!-- ── Trending ── -->
    <div class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mt-14">
      <div class="flex items-end justify-between mb-6">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">Sedang Trending 🔥</h2>
          <p class="text-sm text-gray-500 mt-1">Buku yang paling banyak dicari saat ini</p>
        </div>
        <RouterLink to="/books" class="text-sm font-bold text-[#0056A3] hover:underline">
          Lihat Semua
        </RouterLink>
      </div>

      <div v-if="loadingTrending" class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <div v-for="i in 5" :key="i" class="skeleton h-[320px] rounded-lg" />
      </div>

      <div v-else-if="trending.length > 0" class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <BookCard v-for="book in trending.slice(0, 5)" :key="book.id" :book="book" />
      </div>

      <div v-else class="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
        <p class="text-gray-500">Belum ada data trending.</p>
      </div>
    </div>

    <!-- ── Rekomendasi Personal (hanya jika login) ── -->
    <div v-if="authStore.isAuthenticated" class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mt-14">
      <div class="flex items-end justify-between mb-6">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">Rekomendasi untuk Anda ✨</h2>
          <p class="text-sm text-gray-500 mt-1">Berdasarkan riwayat pencarian dan pembelian Anda</p>
        </div>
        <RouterLink to="/books" class="text-sm font-bold text-[#0056A3] hover:underline">
          Jelajahi Lainnya
        </RouterLink>
      </div>

      <div v-if="loadingRecommendations" class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <div v-for="i in 6" :key="i" class="skeleton h-[320px] rounded-lg" />
      </div>

      <div v-else-if="recommendations.length > 0" class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <BookCard v-for="book in recommendations" :key="book.id" :book="book" />
      </div>

      <div v-else class="text-center py-12 bg-blue-50 rounded-lg border border-blue-100">
        <p class="text-gray-500 text-sm">Belum ada rekomendasi — mulai jelajahi dan beli buku untuk melihat rekomendasi personal!</p>
      </div>
    </div>

  </div>
</template>
