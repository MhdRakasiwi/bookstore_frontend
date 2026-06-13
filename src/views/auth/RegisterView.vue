<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotification } from '@/composables/useNotification'

const router = useRouter()
const authStore = useAuthStore()
const { success, error } = useNotification()

const form = ref({
  name: '',
  fullName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: ''
})

const loading = ref(false)

async function handleRegister() {
  if (form.value.password !== form.value.confirmPassword) {
    error('Validasi Gagal', 'Password dan Konfirmasi Password tidak cocok.')
    return
  }

  loading.value = true
  try {
    await authStore.register({
      name: form.value.name,
      fullName: form.value.fullName || form.value.name,
      email: form.value.email,
      password: form.value.password,
      phone: form.value.phone || undefined,
    })
    success('Pendaftaran Berhasil', 'Selamat datang!')
    router.push('/')
  } catch (err: any) {
    error('Pendaftaran Gagal', err.response?.data?.message || 'Gagal mendaftarkan akun.')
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
      <h2 class="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">Daftar Akun Baru</h2>
      <p class="mt-2 text-center text-sm text-gray-600">
        Sudah punya akun?
        <RouterLink to="/login" class="font-medium text-[#0056A3] hover:text-[#004585]">Masuk di sini</RouterLink>
      </p>
    </div>

    <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
      <div class="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-gray-200">
        <form class="space-y-5" @submit.prevent="handleRegister">
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label for="name" class="block text-sm font-medium text-gray-700">Nama Panggilan <span class="text-red-500">*</span></label>
              <div class="mt-1">
                <input id="name" v-model="form.name" type="text" required class="input w-full" placeholder="e.g. Budi" />
              </div>
            </div>
            <div>
              <label for="fullName" class="block text-sm font-medium text-gray-700">Nama Lengkap</label>
              <div class="mt-1">
                <input id="fullName" v-model="form.fullName" type="text" class="input w-full" placeholder="e.g. Budi Santoso" />
              </div>
            </div>
          </div>

          <div>
            <label for="email" class="block text-sm font-medium text-gray-700">Alamat Email <span class="text-red-500">*</span></label>
            <div class="mt-1">
              <input id="email" v-model="form.email" type="email" autocomplete="email" required class="input w-full" />
            </div>
          </div>

          <div>
            <label for="phone" class="block text-sm font-medium text-gray-700">Nomor Handphone</label>
            <div class="mt-1">
              <input id="phone" v-model="form.phone" type="tel" class="input w-full" placeholder="08123456789 (opsional)" />
            </div>
          </div>

          <div>
            <label for="password" class="block text-sm font-medium text-gray-700">Password <span class="text-red-500">*</span></label>
            <div class="mt-1">
              <input id="password" v-model="form.password" type="password" autocomplete="new-password" required class="input w-full" />
            </div>
          </div>

          <div>
            <label for="confirmPassword" class="block text-sm font-medium text-gray-700">Konfirmasi Password <span class="text-red-500">*</span></label>
            <div class="mt-1">
              <input id="confirmPassword" v-model="form.confirmPassword" type="password" autocomplete="new-password" required class="input w-full" />
            </div>
          </div>

          <div>
            <button type="submit" :disabled="loading" class="w-full btn btn-primary flex justify-center py-2.5">
              <svg v-if="loading" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ loading ? 'Memproses...' : 'Daftar Sekarang' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
