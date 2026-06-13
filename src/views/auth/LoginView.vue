<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotification } from '@/composables/useNotification'

const router = useRouter()
const authStore = useAuthStore()
const { success, error } = useNotification()

const email = ref('')
const password = ref('')
const loading = ref(false)

async function handleLogin() {
  if (!email.value || !password.value) {
    error('Validasi Gagal', 'Email dan password harus diisi.')
    return
  }

  loading.value = true
  try {
    await authStore.login({ email: email.value, password: password.value })
    success('Login Berhasil', 'Selamat datang kembali!')
    router.push('/')
  } catch (err: any) {
    error('Login Gagal', err.response?.data?.message || 'Kredensial tidak valid.')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
    <div class="sm:mx-auto sm:w-full sm:max-w-md">
      <div class="flex justify-center mb-6">
        <div class="w-12 h-12 rounded bg-[#0056A3] text-white flex items-center justify-center font-bold text-2xl">
          G
        </div>
      </div>
      <h2 class="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">Masuk ke Akun Anda</h2>
      <p class="mt-2 text-center text-sm text-gray-600">
        Atau
        <RouterLink to="/register" class="font-medium text-[#0056A3] hover:text-[#004585]">daftar akun baru</RouterLink>
      </p>
    </div>

    <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
      <div class="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-gray-200">
        <form class="space-y-6" @submit.prevent="handleLogin">
          <div>
            <label for="email" class="block text-sm font-medium text-gray-700">Alamat Email</label>
            <div class="mt-1">
              <input id="email" v-model="email" name="email" type="email" autocomplete="email" required class="input w-full" />
            </div>
          </div>

          <div>
            <label for="password" class="block text-sm font-medium text-gray-700">Password</label>
            <div class="mt-1">
              <input id="password" v-model="password" name="password" type="password" autocomplete="current-password" required class="input w-full" />
            </div>
          </div>

          <div class="flex items-center justify-between">
            <div class="flex items-center">
              <input id="remember-me" name="remember-me" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-[#0056A3] focus:ring-[#0056A3]" />
              <label for="remember-me" class="ml-2 block text-sm text-gray-900">Ingat saya</label>
            </div>

            <div class="text-sm">
              <a href="#" class="font-medium text-[#0056A3] hover:text-[#004585]">Lupa password?</a>
            </div>
          </div>

          <div>
            <button type="submit" :disabled="loading" class="w-full btn btn-primary flex justify-center py-2.5">
              <svg v-if="loading" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ loading ? 'Memproses...' : 'Masuk' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
