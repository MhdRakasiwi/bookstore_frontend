<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { usersApi, uploadApi } from '@/api'
import { useAuthStore } from '@/stores/auth'
import { useNotification } from '@/composables/useNotification'
import type { UserResponse } from '@/types'

const authStore = useAuthStore()
const { success, error } = useNotification()

const profile = ref<UserResponse | null>(authStore.user)
const form = ref({ name: '', email: '' })
const uploading = ref(false)
const saving = ref(false)

onMounted(() => {
  if (profile.value) {
    form.value = { name: profile.value.name, email: profile.value.email }
  }
})

async function saveProfile() {
  if (!authStore.user?.id) return
  saving.value = true
  try {
    // Gunakan PATCH (bukan PUT) agar tidak perlu kirim password & role
    const res = await usersApi.patch(authStore.user.id, { name: form.value.name, email: form.value.email })
    // ApiResponse<UserResponse> → .data.data
    const updated = res.data.data
    authStore.user = updated
    localStorage.setItem('user', JSON.stringify(updated))
    profile.value = updated
    success('Profil berhasil diperbarui!')
  } catch { error('Gagal', 'Tidak dapat menyimpan profil') }
  finally { saving.value = false }
}

async function handleAvatarUpload(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  uploading.value = true
  try {
    const res = await uploadApi.uploadImage(file)
    // ApiResponse<{ url: string }> → .data.data.url
    const imageUrl = res.data.data.url
    // Backend belum support profilePicture field — simpan hanya di localStorage
    if (authStore.user) {
      authStore.user = { ...authStore.user, profilePicture: imageUrl }
      localStorage.setItem('user', JSON.stringify(authStore.user))
      profile.value = authStore.user
    }
    success('Foto profil berhasil diperbarui!')
  } catch { error('Gagal', 'Tidak dapat mengunggah foto') }
  finally { uploading.value = false }
}
</script>

<template>
  <div class="bg-gray-50 min-h-screen py-10">
    <div class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 class="text-2xl font-bold text-gray-900 mb-8">Profil Saya</h1>

      <div class="bg-white border border-gray-200 rounded-lg p-8 space-y-8">
        <!-- Avatar -->
        <div class="flex items-center gap-6">
          <div class="relative shrink-0">
            <div class="w-24 h-24 rounded-full bg-[#0056A3] text-white flex items-center justify-center text-3xl font-bold overflow-hidden shadow-sm">
              <img v-if="profile?.profilePicture" :src="profile.profilePicture" class="w-full h-full object-cover" />
              <span v-else>{{ profile?.name?.charAt(0)?.toUpperCase() || '?' }}</span>
            </div>
            <label class="absolute bottom-0 right-0 w-8 h-8 bg-white border border-gray-200 text-[#0056A3] hover:text-white hover:bg-[#0056A3] rounded-full flex items-center justify-center cursor-pointer transition-colors shadow-sm" :class="uploading ? 'opacity-60' : ''">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              <input type="file" accept="image/*" @change="handleAvatarUpload" class="hidden" :disabled="uploading" />
            </label>
          </div>
          <div>
            <p class="font-bold text-xl text-gray-900">{{ profile?.name }}</p>
            <p class="text-gray-500 text-sm mt-1">{{ profile?.email }}</p>
            <span class="inline-block mt-2 px-3 py-1 bg-blue-50 text-[#0056A3] text-xs font-bold rounded-full capitalize">
              {{ profile?.role?.replace('ROLE_', '') }}
            </span>
          </div>
        </div>

        <hr class="border-gray-100" />

        <!-- Form -->
        <div class="space-y-5">
          <div>
            <label class="block text-sm font-bold text-gray-700 mb-2">Nama Lengkap</label>
            <input v-model="form.name" type="text"
              class="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#0056A3] focus:ring-1 focus:ring-[#0056A3] transition-colors" />
          </div>
          <div>
            <label class="block text-sm font-bold text-gray-700 mb-2">Email</label>
            <input v-model="form.email" type="email"
              class="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#0056A3] focus:ring-1 focus:ring-[#0056A3] transition-colors" />
          </div>
        </div>

        <div class="pt-4">
          <button @click="saveProfile" :disabled="saving"
            class="w-full sm:w-auto px-8 py-3 btn btn-primary flex justify-center items-center gap-2 transition-colors">
            <svg v-if="saving" class="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            {{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
