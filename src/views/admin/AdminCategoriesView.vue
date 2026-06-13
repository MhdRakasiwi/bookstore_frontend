<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { categoriesApi } from '@/api'
import { useNotification } from '@/composables/useNotification'
import AppPagination from '@/components/ui/AppPagination.vue'
import type { CategoryResponse, CategoryRequest, PageResponse } from '@/types'

const { success, error } = useNotification()

const result = ref<PageResponse<CategoryResponse> | null>(null)
const loading = ref(true)
const query = ref({ page: 0, size: 10, keyword: '' }) // search params

const showModal = ref(false)
const saving = ref(false)
const editingId = ref<number | null>(null)
const form = ref<CategoryRequest>({ name: '', description: '' })

onMounted(fetchCategories)

async function fetchCategories() {
  loading.value = true
  try {
    const res = await categoriesApi.search(query.value)
    // ApiResponse<PageResponse<CategoryResponse>> → .data.data
    result.value = res.data.data || null
  } finally { loading.value = false }
}

function handleSearch() {
  query.value.page = 0
  fetchCategories()
}

function handlePageChange(page: number) {
  query.value.page = page
  fetchCategories()
}

function openAdd() {
  editingId.value = null
  form.value = { name: '', description: '' }
  showModal.value = true
}

function openEdit(cat: CategoryResponse) {
  editingId.value = cat.id
  form.value = { name: cat.name, description: cat.description }
  showModal.value = true
}

async function saveCategory() {
  saving.value = true
  try {
    if (editingId.value) {
      await categoriesApi.update(editingId.value, form.value)
      success('Kategori diperbarui')
    } else {
      await categoriesApi.create(form.value)
      success('Kategori ditambahkan')
    }
    showModal.value = false
    fetchCategories()
  } catch { error('Gagal', 'Tidak dapat menyimpan kategori') }
  finally { saving.value = false }
}

async function deleteCategory(id: number) {
  if (!confirm('Yakin ingin menghapus kategori ini?')) return
  try {
    await categoriesApi.delete(id)
    success('Kategori dihapus')
    fetchCategories()
  } catch { error('Gagal', 'Tidak dapat menghapus kategori. Mungkin sedang digunakan oleh buku.') }
}
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-[#3A2A1E]">Kelola Kategori</h1>
        <p class="text-[#A97C55] text-sm mt-1">Total {{ result?.totalElements || 0 }} kategori</p>
      </div>
      <button @click="openAdd" class="px-4 py-2 bg-[#8B2121] !text-[#FAF6EE] hover:bg-[#9E2B2B] text-[#3A2A1E] font-semibold rounded-xl transition-colors flex items-center gap-2">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>
        Tambah Kategori
      </button>
    </div>

    <!-- Search -->
    <div class="glass-card rounded-2xl p-4 mb-6">
      <form @submit.prevent="handleSearch" class="relative max-w-md">
        <input v-model="query.keyword" type="text" placeholder="Cari kategori..."
          class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] transition-colors" />
        <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A97C55]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
      </form>
    </div>

    <!-- Table -->
    <div class="glass-card rounded-2xl overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-[#EDE2C8]/50 text-[#8A5E35] text-sm border-b border-[#E0D0AC]/50">
              <th class="px-6 py-4 font-semibold w-16">ID</th>
              <th class="px-6 py-4 font-semibold">NAMA KATEGORI</th>
              <th class="px-6 py-4 font-semibold">DESKRIPSI</th>
              <th class="px-6 py-4 font-semibold text-right">AKSI</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-700/50">
            <tr v-if="loading" v-for="i in 5" :key="i" class="animate-pulse">
              <td class="px-6 py-4"><div class="h-4 bg-[#E0D0AC] rounded w-8" /></td>
              <td class="px-6 py-4"><div class="h-4 bg-[#E0D0AC] rounded w-32" /></td>
              <td class="px-6 py-4"><div class="h-4 bg-[#E0D0AC] rounded w-48" /></td>
              <td class="px-6 py-4"></td>
            </tr>
            <tr v-else-if="result?.content?.length === 0">
              <td colspan="4" class="px-6 py-12 text-center text-[#A97C55]">Tidak ada kategori ditemukan.</td>
            </tr>
            <tr v-else v-for="cat in result?.content" :key="cat.id" class="hover:bg-[#EDE2C8]/20 transition-colors">
              <td class="px-6 py-4 text-[#8A5E35]">#{{ cat.id }}</td>
              <td class="px-6 py-4 font-semibold text-[#3A2A1E]">{{ cat.name }}</td>
              <td class="px-6 py-4 text-[#8A5E35] text-sm">{{ cat.description || '-' }}</td>
              <td class="px-6 py-4 text-right">
                <div class="flex items-center justify-end gap-2">
                  <button @click="openEdit(cat)" class="p-2 text-[#8A5E35] hover:text-[#8B2121] hover:bg-indigo-400/10 rounded-lg transition-colors">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </button>
                  <button @click="deleteCategory(cat.id)" class="p-2 text-[#8A5E35] hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="result && result.totalPages > 1" class="p-4 border-t border-[#E0D0AC]/50">
        <AppPagination :current-page="result.page" :total-pages="result.totalPages" @change="handlePageChange" />
      </div>
    </div>

    <!-- Modal Form -->
    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <div class="bg-[#FAF6EE] border border-[#DDD0B8] rounded-2xl w-full max-w-md p-6 shadow-2xl">
          <h2 class="font-bold text-[#3A2A1E] text-lg mb-5">{{ editingId ? 'Edit Kategori' : 'Tambah Kategori' }}</h2>
          <div class="space-y-4">
            <div>
              <label class="text-sm text-[#8A5E35] mb-1 block">Nama Kategori *</label>
              <input v-model="form.name" type="text" class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] transition-colors" />
            </div>
            <div>
              <label class="text-sm text-[#8A5E35] mb-1 block">Deskripsi</label>
              <textarea v-model="form.description" rows="3" class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] resize-none transition-colors" />
            </div>
          </div>
          <div class="flex gap-3 mt-6">
            <button @click="showModal = false" class="flex-1 py-2.5 border border-[#E0D0AC] text-[#8A5E35] hover:text-[#3A2A1E] rounded-xl transition-colors text-sm">Batal</button>
            <button @click="saveCategory" :disabled="saving" class="flex-1 py-2.5 bg-[#8B2121] !text-[#FAF6EE] hover:bg-[#9E2B2B] disabled:opacity-60 text-[#3A2A1E] font-semibold rounded-xl transition-colors text-sm">
              {{ saving ? 'Menyimpan...' : 'Simpan' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
