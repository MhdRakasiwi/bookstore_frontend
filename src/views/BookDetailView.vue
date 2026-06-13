<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { booksApi, reviewsApi } from '@/api'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import { useAuthStore } from '@/stores/auth'
import { useNotification } from '@/composables/useNotification'
import { formatCurrency, formatDate } from '@/utils/formatters'
import type { BookResponse, ReviewResponse } from '@/types'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()
const wishlistStore = useWishlistStore()
const authStore = useAuthStore()
const { success, error } = useNotification()

const bookId = Number(route.params.id)
const book = ref<BookResponse | null>(null)
const reviews = ref<ReviewResponse[]>([])
const related = ref<BookResponse[]>([])
const loading = ref(true)
const addingToCart = ref(false)
const submittingReview = ref(false)
const quantity = ref(1)

const reviewForm = ref({ rating: 5, comment: '' })
const hoverRating = ref(0)

const isInWishlist = computed(() => wishlistStore.isInWishlist(bookId))

onMounted(async () => {
  try {
    const [bookRes, reviewsRes] = await Promise.all([
      booksApi.getById(bookId),
      reviewsApi.search({ bookId }),
    ])
    // ApiResponse<BookResponse> → .data.data
    book.value = bookRes.data.data
    // ApiResponse<PageResponse<ReviewResponse>> → .data.data.data
    reviews.value = reviewsRes.data.data?.content || []

    // Load frequently bought together
    try {
      const relatedRes = await booksApi.getFrequentlyBoughtTogether(bookId)
      related.value = relatedRes.data.data?.content || []
    } catch {}

    if (authStore.isAuthenticated) {
      wishlistStore.fetchWishlist()
    }
  } catch (e) {
    error('Gagal', 'Buku tidak ditemukan')
    router.push('/books')
  } finally {
    loading.value = false
  }
})

async function addToCart() {
  if (!authStore.isAuthenticated) { router.push('/login'); return }
  addingToCart.value = true
  try {
    await cartStore.addItem(bookId, quantity.value)
    success('Berhasil!', `${book.value?.title} ditambahkan ke keranjang`)
  } catch { error('Gagal', 'Tidak dapat menambahkan ke keranjang') }
  finally { addingToCart.value = false }
}

async function toggleWishlist() {
  if (!authStore.isAuthenticated) { router.push('/login'); return }
  try {
    await wishlistStore.toggleWishlist(bookId)
    success(isInWishlist.value ? 'Dihapus dari wishlist' : 'Ditambahkan ke wishlist')
  } catch { error('Gagal', 'Tidak dapat mengubah wishlist') }
}

async function submitReview() {
  if (!authStore.isAuthenticated) { router.push('/login'); return }
  submittingReview.value = true
  try {
    const { data } = await reviewsApi.create({
      userId: authStore.user!.id,
      bookId,
      rating: reviewForm.value.rating,
      comment: reviewForm.value.comment,
    })
    reviews.value.unshift(data.data)
    reviewForm.value = { rating: 5, comment: '' }
    success('Ulasan berhasil dikirim!')
  } catch { error('Gagal', 'Tidak dapat mengirim ulasan') }
  finally { submittingReview.value = false }
}

// Computed average rating from local reviews
const averageRating = computed(() => {
  if (!reviews.value.length) return 0
  return reviews.value.reduce((s, r) => s + r.rating, 0) / reviews.value.length
})
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div v-if="loading" class="grid lg:grid-cols-2 gap-12 animate-pulse">
      <div class="aspect-[3/4] bg-[#EDE2C8] rounded-3xl" />
      <div class="space-y-4"><div class="h-8 bg-[#EDE2C8] rounded w-2/3" /><div class="h-4 bg-[#EDE2C8] rounded w-1/3" /><div class="h-24 bg-[#EDE2C8] rounded" /></div>
    </div>

    <template v-else-if="book">
      <div class="grid lg:grid-cols-2 gap-12">
        <!-- Cover Image -->
        <div class="relative">
          <div class="aspect-[3/4] rounded-3xl overflow-hidden bg-[#EDE2C8] shadow-2xl shadow-indigo-500/10">
            <img v-if="book.coverImage" :src="book.coverImage" :alt="book.title"
              class="w-full h-full object-cover" />
            <div v-else class="w-full h-full flex items-center justify-center text-[#C4A87A]">
              <svg class="w-24 h-24" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
            </div>
          </div>
        </div>

        <!-- Book Info -->
        <div class="flex flex-col gap-6">
          <!-- Category Badge -->
          <div>
            <span class="px-3 py-1 bg-[#8B2121]/20 border border-[#8B2121]/30 text-[#8B2121] text-xs font-medium rounded-full">
              {{ book.categoryName }}
            </span>
          </div>

          <div>
            <h1 class="text-3xl font-bold text-[#3A2A1E] leading-tight">{{ book.title }}</h1>
            <p class="text-[#8A5E35] mt-2 text-sm">oleh <span class="text-[#8B2121] font-medium">{{ book.authorName }}</span></p>
          </div>

          <!-- Rating -->
          <div class="flex items-center gap-3">
            <div class="flex">
              <svg v-for="i in 5" :key="i" class="w-5 h-5" :class="i <= Math.round(averageRating) ? 'text-amber-400' : 'text-[#C4A87A]'" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
            </div>
            <span class="text-[#3A2A1E] font-semibold">{{ averageRating.toFixed(1) }}</span>
            <span class="text-[#A97C55] text-sm">({{ reviews.length }} ulasan)</span>
          </div>

          <!-- Price -->
          <div class="flex items-center gap-4">
            <span class="text-4xl font-bold text-[#3A2A1E]">{{ formatCurrency(book.price) }}</span>
          </div>

          <!-- Stock -->
          <div class="flex items-center gap-2">
            <span :class="book.stock > 0 ? 'text-emerald-400' : 'text-red-400'" class="text-sm font-medium">
              {{ book.stock > 0 ? `Stok tersedia (${book.stock})` : 'Stok habis' }}
            </span>
          </div>

          <!-- Meta info -->
          <div class="grid grid-cols-2 gap-3 text-sm">
            <div v-if="book.isbn" class="glass-card rounded-xl p-3">
              <p class="text-[#A97C55] text-xs">ISBN</p>
              <p class="text-slate-200 font-medium mt-0.5">{{ book.isbn }}</p>
            </div>
            <div v-if="book.publisher" class="glass-card rounded-xl p-3">
              <p class="text-[#A97C55] text-xs">Penerbit</p>
              <p class="text-slate-200 font-medium mt-0.5">{{ book.publisher }}</p>
            </div>
            <div v-if="book.language" class="glass-card rounded-xl p-3">
              <p class="text-[#A97C55] text-xs">Bahasa</p>
              <p class="text-slate-200 font-medium mt-0.5">{{ book.language }}</p>
            </div>
            <div v-if="book.publicationYear" class="glass-card rounded-xl p-3">
              <p class="text-[#A97C55] text-xs">Tahun Terbit</p>
              <p class="text-slate-200 font-medium mt-0.5">{{ book.publicationYear }}</p>
            </div>
          </div>

          <!-- Quantity + Cart -->
          <div class="flex items-center gap-4" v-if="book.stock > 0">
            <div class="flex items-center gap-2 glass-card rounded-xl px-3 py-2">
              <button @click="quantity = Math.max(1, quantity - 1)" class="w-7 h-7 rounded-lg bg-[#E0D0AC] hover:bg-slate-600 text-[#3A2A1E] flex items-center justify-center transition-colors">−</button>
              <span class="w-8 text-center text-[#3A2A1E] font-semibold">{{ quantity }}</span>
              <button @click="quantity = Math.min(book.stock, quantity + 1)" class="w-7 h-7 rounded-lg bg-[#E0D0AC] hover:bg-slate-600 text-[#3A2A1E] flex items-center justify-center transition-colors">+</button>
            </div>
            <button @click="addToCart" :disabled="addingToCart"
              class="flex-1 py-3 bg-[#8B2121] !text-[#FAF6EE] hover:bg-[#9E2B2B] disabled:opacity-60 text-[#3A2A1E] font-semibold rounded-xl transition-all shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 flex items-center justify-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              {{ addingToCart ? 'Menambahkan...' : 'Tambah ke Keranjang' }}
            </button>
            <button @click="toggleWishlist"
              :class="['p-3 rounded-xl border transition-all', isInWishlist ? 'border-rose-500/50 bg-rose-500/10 text-rose-400' : 'border-[#E0D0AC] text-[#8A5E35] hover:border-rose-500/30 hover:text-rose-400']">
              <svg class="w-5 h-5" :fill="isInWishlist ? 'currentColor' : 'none'" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
            </button>
          </div>

          <!-- Description -->
          <div v-if="book.description" class="glass-card rounded-2xl p-5">
            <h3 class="text-sm font-semibold text-[#8A5E35] uppercase tracking-wider mb-3">Deskripsi</h3>
            <p class="text-[#6B4226] text-sm leading-relaxed">{{ book.description }}</p>
          </div>
        </div>
      </div>

      <!-- Frequently Bought Together -->
      <div v-if="related.length > 0" class="mt-16">
        <h2 class="text-xl font-bold text-[#3A2A1E] mb-6">Sering Dibeli Bersama</h2>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          <RouterLink v-for="rb in related" :key="rb.id" :to="`/books/${rb.id}`"
            class="glass-card rounded-2xl overflow-hidden hover:border-[#8B2121]/30 transition-all group">
            <div class="aspect-[3/4] bg-[#EDE2C8] overflow-hidden">
              <img v-if="rb.coverImage" :src="rb.coverImage" :alt="rb.title" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            </div>
            <div class="p-3">
              <p class="text-xs font-semibold text-[#3A2A1E] line-clamp-2">{{ rb.title }}</p>
              <p class="text-xs text-[#8B2121] mt-1">{{ formatCurrency(rb.price) }}</p>
            </div>
          </RouterLink>
        </div>
      </div>

      <!-- Reviews -->
      <div class="mt-16">
        <h2 class="text-xl font-bold text-[#3A2A1E] mb-6">Ulasan ({{ reviews.length }})</h2>

        <!-- Review Form -->
        <div v-if="authStore.isAuthenticated" class="glass-card rounded-2xl p-6 mb-8">
          <h3 class="text-sm font-semibold text-[#6B4226] mb-4">Tulis Ulasan</h3>
          <!-- Star Rating -->
          <div class="flex gap-1 mb-4">
            <button v-for="i in 5" :key="i"
              @click="reviewForm.rating = i" @mouseenter="hoverRating = i" @mouseleave="hoverRating = 0">
              <svg class="w-7 h-7 transition-colors" :class="i <= (hoverRating || reviewForm.rating) ? 'text-amber-400' : 'text-[#C4A87A]'" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
            </button>
          </div>
          <textarea v-model="reviewForm.comment" rows="3" placeholder="Ceritakan pengalaman kamu dengan buku ini..."
            class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-3 text-sm text-[#3A2A1E] placeholder-slate-500 focus:outline-none focus:border-[#8B2121] resize-none transition-colors" />
          <button @click="submitReview" :disabled="submittingReview"
            class="mt-3 px-6 py-2 bg-[#8B2121] !text-[#FAF6EE] hover:bg-[#9E2B2B] disabled:opacity-60 text-[#3A2A1E] text-sm font-semibold rounded-xl transition-colors">
            {{ submittingReview ? 'Mengirim...' : 'Kirim Ulasan' }}
          </button>
        </div>

        <!-- Reviews List -->
        <div class="space-y-4">
          <div v-for="review in reviews" :key="review.id" class="glass-card rounded-2xl p-5">
            <div class="flex items-start justify-between mb-3">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-full bg-[#8B2121] !text-[#FAF6EE]/30 flex items-center justify-center text-indigo-300 font-bold text-sm">
                  {{ review.userFullName?.charAt(0)?.toUpperCase() || '?' }}
                </div>
                <div>
                  <p class="text-sm font-semibold text-[#3A2A1E]">{{ review.userFullName }}</p>
                  <p v-if="review.createdAt" class="text-xs text-[#A97C55] mt-0.5">{{ formatDate(review.createdAt) }}</p>
                </div>
              </div>
              <div class="flex">
                <svg v-for="i in 5" :key="i" class="w-4 h-4" :class="i <= review.rating ? 'text-amber-400' : 'text-[#C4A87A]'" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
              </div>
            </div>
            <p class="text-[#6B4226] text-sm leading-relaxed">{{ review.comment }}</p>
          </div>
          <div v-if="reviews.length === 0" class="text-center py-12 glass-card rounded-2xl">
            <p class="text-[#A97C55] text-sm">Belum ada ulasan. Jadilah yang pertama!</p>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
