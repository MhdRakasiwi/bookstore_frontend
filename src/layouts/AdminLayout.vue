<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotification } from '@/composables/useNotification'
import { getInitials } from '@/utils/formatters'

const authStore = useAuthStore()
const { success } = useNotification()
const router = useRouter()
const sidebarOpen = ref(true)

function logout() {
  authStore.logout()
  success('Keluar berhasil')
  router.push('/')
}

const navItems = [
  { name: 'Dashboard', to: '/admin/dashboard', icon: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z' },
  { name: 'Buku', to: '/admin/books', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
  { name: 'Kategori', to: '/admin/categories', icon: 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z' },
  { name: 'Penulis', to: '/admin/authors', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
  { name: 'Pesanan', to: '/admin/orders', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
  { name: 'Laporan', to: '/admin/reports', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
]
</script>

<template>
  <div class="min-h-screen flex bg-[#F5EFE0]">
    <!-- Sidebar -->
    <aside
      :class="[
        'flex flex-col bg-[#FAF6EE] border-r border-[#DDD0B8] transition-all duration-300 flex-shrink-0',
        sidebarOpen ? 'w-60' : 'w-16',
      ]"
    >
      <!-- Logo -->
      <div class="flex items-center gap-3 h-16 px-4 border-b border-[#DDD0B8]">
        <div class="w-8 h-8 bg-[#8B2121] !text-[#FAF6EE] rounded-lg flex items-center justify-center flex-shrink-0 shadow-lg shadow-[#8B2121]/30">
          <svg class="w-4.5 h-4.5 text-[#3A2A1E]" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
          </svg>
        </div>
        <Transition name="fade">
          <span v-if="sidebarOpen" class="font-bold text-[#3A2A1E] text-sm">Admin Panel</span>
        </Transition>
      </div>

      <!-- Nav -->
      <nav class="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          :title="!sidebarOpen ? item.name : undefined"
          class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group"
          active-class="bg-[#8B2121]/20 text-[#8B2121] border border-[#8B2121]/30"
          :class="['text-[#8A5E35] hover:bg-[#EDE2C8] hover:text-[#3A2A1E]']"
        >
          <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="item.icon" />
          </svg>
          <Transition name="fade">
            <span v-if="sidebarOpen" class="truncate">{{ item.name }}</span>
          </Transition>
        </RouterLink>
      </nav>

      <!-- User + Collapse -->
      <div class="border-t border-[#DDD0B8] p-3 space-y-2">
        <RouterLink to="/" class="flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-[#A97C55] hover:bg-[#EDE2C8] hover:text-[#6B4226] transition-colors">
          <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span v-if="sidebarOpen">Ke Toko</span>
        </RouterLink>

        <div v-if="sidebarOpen" class="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#EDE2C8]">
          <div class="w-7 h-7 rounded-lg bg-[#8B2121] !text-[#FAF6EE] flex items-center justify-center flex-shrink-0">
            <span class="text-xs font-bold text-[#3A2A1E]">{{ getInitials(authStore.user?.name || 'A') }}</span>
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-xs font-semibold text-[#3A2A1E] truncate">{{ authStore.user?.name }}</p>
            <p class="text-xs text-[#8B2121]">Admin</p>
          </div>
          <button @click="logout" class="text-[#A97C55] hover:text-red-400 transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>

        <button
          @click="sidebarOpen = !sidebarOpen"
          class="w-full flex items-center justify-center py-2 rounded-xl text-[#A97C55] hover:bg-[#EDE2C8] hover:text-[#3A2A1E] transition-colors"
        >
          <svg :class="['w-4 h-4 transition-transform duration-300', sidebarOpen ? 'rotate-180' : '']" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>
    </aside>

    <!-- Main -->
    <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
      <!-- Top bar -->
      <header class="h-16 flex items-center px-6 bg-[#EDE2C8]/60 border-b border-[#DDD0B8] backdrop-blur-sm flex-shrink-0">
        <h1 class="text-lg font-semibold text-[#3A2A1E]">
          <RouterView name="title" />
        </h1>
      </header>

      <!-- Page Content -->
      <main class="flex-1 overflow-y-auto p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>
