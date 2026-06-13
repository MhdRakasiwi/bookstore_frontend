<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import { useNotification } from '@/composables/useNotification'

const authStore = useAuthStore()
const cartStore = useCartStore()
const wishlistStore = useWishlistStore()
const { success, error } = useNotification()
const router = useRouter()

const form = ref({ name: '', email: '', password: '' })
const loading = ref(false)
const errors = ref<Record<string, string>>({})

function validate() {
  errors.value = {}
  if (!form.value.name.trim()) errors.value.name = 'Nama wajib diisi'
  if (!form.value.email) errors.value.email = 'Email wajib diisi'
  if (!form.value.password || form.value.password.length < 8) errors.value.password = 'Password minimal 8 karakter'
  return Object.keys(errors.value).length === 0
}

async function handleRegister() {
  if (!validate()) return
  loading.value = true
  try {
    await authStore.register(form.value)
    await Promise.all([cartStore.fetchCart(), wishlistStore.fetchWishlist()])
    success('Akun berhasil dibuat!', `Selamat datang, ${form.value.name}!`)
    router.push('/')
  } catch (e: any) {
    const msg = e?.response?.data?.message || 'Pendaftaran gagal'
    error('Registrasi Gagal', msg)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center px-4 py-16 relative overflow-hidden bg-[#FDFAF5]">
    
    <!-- Decorative background -->
    <div class="absolute inset-0 pointer-events-none">
      <div class="absolute top-20 right-10 w-96 h-96 rounded-full bg-[#EDE2C8] opacity-30 blur-3xl"></div>
      <div class="absolute bottom-20 left-10 w-80 h-80 rounded-full bg-[#F5EDD8] opacity-40 blur-3xl"></div>
    </div>

    <div class="relative w-full max-w-md z-10">
      
      <!-- Logo -->
      <div class="text-center mb-8">
        <RouterLink to="/" class="inline-flex items-center gap-3 mb-6 group">
          <div class="w-10 h-10 rounded-xl bg-[#8B2121] text-white flex items-center justify-center shadow-lg transition-transform group-hover:scale-105">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
            </svg>
          </div>
          <span class="text-xl font-bold font-serif text-[#1C1008]">Toko Buku</span>
        </RouterLink>
        <h1 class="heading-md">Buat Akun Baru</h1>
        <p class="text-[13px] text-[#A97C55] mt-1 font-medium">Bergabunglah dengan ribuan pembaca setia lainnya.</p>
      </div>

      <!-- Card -->
      <div class="card p-8 sm:p-10">
        <form @submit.prevent="handleRegister" class="space-y-5">
          
          <div>
            <label class="block text-[13px] font-bold text-[#6B4226] mb-1.5">Nama Lengkap</label>
            <input 
              v-model="form.name" 
              type="text" 
              placeholder="Masukkan nama lengkap" 
              class="input w-full"
              :class="{ 'border-red-400 focus:border-red-400 focus:shadow-[0_0_0_3px_rgba(248,113,113,0.1)]': errors.name }"
            />
            <p v-if="errors.name" class="text-red-500 text-xs mt-1.5">{{ errors.name }}</p>
          </div>

          <div>
            <label class="block text-[13px] font-bold text-[#6B4226] mb-1.5">Alamat Email</label>
            <input 
              v-model="form.email" 
              type="email" 
              placeholder="nama@email.com" 
              class="input w-full"
              :class="{ 'border-red-400 focus:border-red-400 focus:shadow-[0_0_0_3px_rgba(248,113,113,0.1)]': errors.email }"
            />
            <p v-if="errors.email" class="text-red-500 text-xs mt-1.5">{{ errors.email }}</p>
          </div>

          <div>
            <label class="block text-[13px] font-bold text-[#6B4226] mb-1.5">Kata Sandi</label>
            <input 
              v-model="form.password" 
              type="password" 
              placeholder="Minimal 8 karakter" 
              class="input w-full"
              :class="{ 'border-red-400 focus:border-red-400 focus:shadow-[0_0_0_3px_rgba(248,113,113,0.1)]': errors.password }"
            />
            <p v-if="errors.password" class="text-red-500 text-xs mt-1.5">{{ errors.password }}</p>
            <p v-else class="text-[#A97C55] text-[11px] mt-1.5">Gunakan kombinasi huruf dan angka agar lebih aman.</p>
          </div>

          <button 
            type="submit" 
            :disabled="loading" 
            class="btn btn-primary w-full justify-center !py-3 mt-2"
          >
            <svg v-if="loading" class="w-4 h-4 animate-spin mr-2" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {{ loading ? 'Mendaftarkan...' : 'Daftar Sekarang' }}
          </button>
        </form>

        <div class="mt-8 pt-6 border-t border-[#EDE2C8] text-center">
          <p class="text-[13px] text-[#A97C55]">
            Sudah punya akun?
            <RouterLink to="/login" class="font-bold text-[#8B2121] hover:underline ml-1">
              Masuk di sini
            </RouterLink>
          </p>
        </div>
      </div>
      
    </div>
  </div>
</template>
