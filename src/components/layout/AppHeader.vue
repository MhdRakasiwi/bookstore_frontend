<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { booksApi } from '@/api'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const searchInput = ref('')
const autocompleteResults = ref<string[]>([])
const showDropdown = ref(false)
let timer: ReturnType<typeof setTimeout>

async function onInput() {
  clearTimeout(timer)
  if (searchInput.value.length < 2) {
    autocompleteResults.value = []
    showDropdown.value = false
    return
  }
  timer = setTimeout(async () => {
    try {
      const res = await booksApi.autocomplete(searchInput.value)
      // ApiResponse<string[]>
      autocompleteResults.value = res.data.data || []
      showDropdown.value = autocompleteResults.value.length > 0
    } catch {
      autocompleteResults.value = []
      showDropdown.value = false
    }
  }, 300)
}

function handleBlur() {
  setTimeout(() => {
    showDropdown.value = false
  }, 200)
}

function handleSearch() {
  if (!searchInput.value.trim()) return
  showDropdown.value = false
  router.push({ name: 'books', query: { keyword: searchInput.value } })
}

function selectItem(text: string) {
  searchInput.value = text
  handleSearch()
}
</script>

<template>
  <header class="sticky top-0 z-40 w-full backdrop-blur-xl bg-[#F5EFE0]/80 border-b border-[#DDD0B8]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16 gap-4">
        <!-- Logo -->
        <RouterLink to="/" class="flex items-center gap-2 flex-shrink-0 group">
          <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-shadow">
            <svg class="w-5 h-5 text-[#3A2A1E]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
          </div>
          <span class="text-xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">PageTurn</span>
        </RouterLink>

        <!-- Search Bar with Autocomplete -->
        <div class="flex-1 max-w-xl mx-4 hidden md:block relative">
          <form @submit.prevent="handleSearch" class="relative group">
            <input v-model="searchInput" @input="onInput" @blur="handleBlur"
              type="text" placeholder="Cari buku, penulis, ISBN..."
              class="w-full bg-[#FAF6EE]/50 border border-[#E0D0AC]/50 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#8B2121] focus:bg-[#FAF6EE] focus:ring-1 focus:ring-indigo-500 transition-all" />
            <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A97C55] group-focus-within:text-[#8B2121] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </form>
          <!-- Autocomplete Dropdown -->
          <div v-if="showDropdown" class="absolute top-full left-0 right-0 mt-2 bg-[#FAF6EE] border border-[#E0D0AC] rounded-xl shadow-xl overflow-hidden z-50">
            <button v-for="item in autocompleteResults" :key="item" @mousedown.prevent="selectItem(item)"
              class="w-full px-4 py-2.5 text-left text-sm text-[#6B4226] hover:bg-[#EDE2C8] hover:text-[#3A2A1E] transition-colors flex items-center gap-3">
              <svg class="w-3.5 h-3.5 text-[#A97C55]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              {{ item }}
            </button>
          </div>
        </div>

        <!-- Right Nav -->
        <div class="flex items-center gap-2">
          <RouterLink to="/books" class="px-3 py-2 text-sm font-medium text-[#6B4226] hover:text-[#3A2A1E] transition-colors">Katalog</RouterLink>

          <template v-if="authStore.isAuthenticated">
            <RouterLink to="/wishlist" class="p-2 text-[#8A5E35] hover:text-rose-400 transition-colors relative" title="Wishlist">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
            </RouterLink>
            <RouterLink to="/cart" class="p-2 text-[#8A5E35] hover:text-[#8B2121] transition-colors" title="Keranjang">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
            </RouterLink>
            <RouterLink v-if="authStore.isAdmin" to="/admin" class="p-2 text-[#8A5E35] hover:text-[#3A2A1E] transition-colors" title="Admin Dashboard">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </RouterLink>
            <div class="relative ml-2 group">
              <RouterLink to="/profile" class="w-8 h-8 rounded-full bg-[#EDE2C8] border border-[#E0D0AC] flex items-center justify-center text-sm font-semibold text-[#3A2A1E] overflow-hidden">
                <img v-if="authStore.user?.profilePicture" :src="authStore.user.profilePicture" class="w-full h-full object-cover" />
                <span v-else>{{ authStore.user?.name?.charAt(0)?.toUpperCase() || 'U' }}</span>
              </RouterLink>
              <div class="absolute right-0 top-full mt-2 w-48 bg-[#FAF6EE] border border-[#DDD0B8] rounded-xl shadow-xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                <div class="px-4 py-2 border-b border-[#DDD0B8] mb-2">
                  <p class="text-sm font-medium text-[#3A2A1E] truncate">{{ authStore.user?.name }}</p>
                  <p class="text-xs text-[#A97C55] truncate">{{ authStore.user?.email }}</p>
                </div>
                <RouterLink to="/orders" class="block px-4 py-2 text-sm text-[#6B4226] hover:text-[#3A2A1E] hover:bg-[#EDE2C8]">Riwayat Pesanan</RouterLink>
                <RouterLink to="/addresses" class="block px-4 py-2 text-sm text-[#6B4226] hover:text-[#3A2A1E] hover:bg-[#EDE2C8]">Alamat Pengiriman</RouterLink>
                <button @click="authStore.logout(); router.push('/login')" class="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-[#EDE2C8] mt-2 border-t border-[#DDD0B8]">Logout</button>
              </div>
            </div>
          </template>
          <template v-else>
            <RouterLink to="/login" class="px-4 py-2 text-sm font-medium text-[#3A2A1E] bg-[#EDE2C8] hover:bg-[#E0D0AC] rounded-xl transition-colors">Masuk</RouterLink>
            <RouterLink to="/register" class="px-4 py-2 text-sm font-medium text-[#3A2A1E] bg-[#8B2121] !text-[#FAF6EE] hover:bg-[#9E2B2B] rounded-xl transition-colors shadow-lg shadow-indigo-500/20">Daftar</RouterLink>
          </template>
        </div>
      </div>
    </div>
  </header>
</template>
