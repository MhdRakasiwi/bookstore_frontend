<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import { getInitials } from '@/utils/formatters'

const authStore = useAuthStore()
const cartStore = useCartStore()
const wishlistStore = useWishlistStore()
const router = useRouter()

const userMenuOpen = ref(false)
const categoryMenuOpen = ref(false)
const searchQuery = ref('')

const sampleCategories = [
  { id: 1, name: 'Fiksi' },
  { id: 2, name: 'Buku Anak' },
  { id: 3, name: 'Pendidikan' },
  { id: 4, name: 'Pengembangan Diri' },
  { id: 5, name: 'Bisnis & Ekonomi' }
]

function handleSearch() {
  if (searchQuery.value.trim()) {
    router.push({ name: 'books', query: { keyword: searchQuery.value.trim() } })
    searchQuery.value = ''
  }
}

function logout() {
  authStore.logout()
  cartStore.clearCart()
  router.push('/')
  userMenuOpen.value = false
}
</script>

<template>
  <div class="min-h-screen flex flex-col font-sans bg-gray-50">
    <!-- ── Top Header ── -->
    <header class="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div class="h-16 flex items-center gap-6">
          
          <!-- Brand Logo -->
          <RouterLink to="/" class="flex items-center gap-2 shrink-0">
            <div class="w-8 h-8 rounded bg-[#0056A3] text-white flex items-center justify-center font-bold text-xl">
              G
            </div>
            <span class="text-[18px] font-bold text-[#0056A3]">Bookstore</span>
          </RouterLink>

          <!-- Kategori Dropdown -->
          <div class="relative hidden lg:block shrink-0">
            <button @click="categoryMenuOpen = !categoryMenuOpen" class="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-[#0056A3]">
              Kategori
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" /></svg>
            </button>
            <Transition name="fade">
              <div v-if="categoryMenuOpen" @click.outside="categoryMenuOpen = false" class="absolute top-full left-0 mt-4 w-64 bg-white border border-gray-200 rounded-md shadow-lg py-2">
                <RouterLink v-for="cat in sampleCategories" :key="cat.id" :to="`/books?categoryId=${cat.id}`" @click="categoryMenuOpen = false" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-[#0056A3]">
                  {{ cat.name }}
                </RouterLink>
                <div class="border-t border-gray-100 mt-2 pt-2">
                  <RouterLink to="/books" @click="categoryMenuOpen = false" class="block px-4 py-2 text-sm font-bold text-[#0056A3]">Lihat Semua Kategori</RouterLink>
                </div>
              </div>
            </Transition>
          </div>

          <!-- Search Bar (Centered) -->
          <div class="flex-1 max-w-3xl hidden md:block relative">
            <form @submit.prevent="handleSearch" class="relative">
              <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              <input 
                v-model="searchQuery" 
                type="search" 
                placeholder="Cari buku, penulis, atau penerbit..." 
                class="w-full bg-white border border-gray-300 rounded-full pl-10 pr-4 py-2 text-sm text-gray-900 focus:outline-none focus:border-[#0056A3]" 
              />
            </form>
          </div>

          <!-- Spacer for mobile -->
          <div class="flex-1 md:hidden"></div>

          <!-- Right Actions -->
          <div class="flex items-center gap-4 shrink-0">
            <!-- Wishlist -->
            <RouterLink to="/wishlist" class="text-gray-700 hover:text-red-500 relative p-1 transition-colors" title="Wishlist">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <span v-if="wishlistStore.items.length > 0" class="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">{{ wishlistStore.items.length }}</span>
            </RouterLink>

            <!-- Cart -->
            <RouterLink to="/cart" class="text-gray-700 hover:text-[#0056A3] relative p-1">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span v-if="cartStore.itemCount > 0" class="absolute -top-1 -right-1 bg-[#0056A3] text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">{{ cartStore.itemCount }}</span>
            </RouterLink>

            <!-- Auth / User Menu -->
            <template v-if="!authStore.isAuthenticated">
              <div class="hidden sm:flex items-center gap-2 border-l border-gray-200 pl-4">
                <RouterLink to="/login" class="btn btn-secondary !py-1.5 !px-4 text-sm">Masuk</RouterLink>
                <RouterLink to="/register" class="btn btn-primary !py-1.5 !px-4 text-sm">Daftar</RouterLink>
              </div>
            </template>
            <template v-else>
              <div class="relative border-l border-gray-200 pl-4">
                <button @click="userMenuOpen = !userMenuOpen" class="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 border border-gray-200 hover:border-[#0056A3] overflow-hidden">
                  <span class="text-xs font-bold text-gray-700">{{ getInitials(authStore.user?.name || 'U') }}</span>
                </button>

                <Transition name="fade">
                  <div v-if="userMenuOpen" @click.outside="userMenuOpen = false" class="absolute right-0 mt-3 w-48 bg-white border border-gray-200 rounded-md shadow-lg py-1">
                    <div class="px-4 py-2 border-b border-gray-100">
                      <p class="text-sm font-bold text-gray-900 truncate">{{ authStore.user?.name }}</p>
                    </div>
                    <RouterLink to="/orders" @click="userMenuOpen = false" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Pesanan Saya</RouterLink>
                    <RouterLink v-if="authStore.isAdmin" to="/admin" @click="userMenuOpen = false" class="block px-4 py-2 text-sm font-bold text-[#0056A3] hover:bg-gray-50">Admin Panel</RouterLink>
                    <div class="border-t border-gray-100 mt-1 pt-1">
                      <button @click="logout" class="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">Keluar</button>
                    </div>
                  </div>
                </Transition>
              </div>
            </template>
          </div>
        </div>
      </div>
    </header>

    <!-- Mobile Search Bar (below header) -->
    <div class="md:hidden bg-white border-b border-gray-200 p-3">
      <form @submit.prevent="handleSearch" class="relative">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        <input v-model="searchQuery" type="search" placeholder="Cari buku..." class="w-full bg-gray-100 rounded-full pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0056A3]" />
      </form>
    </div>

    <!-- ── Main Content ── -->
    <main class="flex-1">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>

    <!-- ── Footer ── -->
    <footer class="bg-white border-t border-gray-200 py-8 mt-auto">
      <div class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <div class="flex items-center gap-2">
          <span class="text-sm font-bold text-gray-900">Gramedia Clone Bookstore</span>
        </div>
        <p class="text-sm text-gray-500">&copy; 2026 Hak Cipta Dilindungi.</p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
