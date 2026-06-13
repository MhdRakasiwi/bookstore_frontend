<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { booksApi, categoriesApi, authorsApi } from '@/api'
import { useNotification } from '@/composables/useNotification'
import { formatCurrency } from '@/utils/formatters'
import AppPagination from '@/components/ui/AppPagination.vue'
import type { BookResponse, PageResponse, CategoryResponse, AuthorResponse, BookQueryParams } from '@/types'

const { success, error } = useNotification()

const result = ref<PageResponse<BookResponse> | null>(null)
const categories = ref<CategoryResponse[]>([])
const authors = ref<AuthorResponse[]>([])
const loading = ref(true)
const deleting = ref<number | null>(null)

const query = ref<BookQueryParams>({ page: 0, size: 10 })
const searchInput = ref('')

onMounted(async () => {
  const [catRes, authRes] = await Promise.all([
    categoriesApi.getAll(),
    authorsApi.getAll(),
  ])
  categories.value = catRes.data.data || []
  authors.value = authRes.data.data || []
  fetchBooks()
})

async function fetchBooks() {
  loading.value = true
  try {
    const res = await booksApi.search(query.value)
    // ApiResponse<PageResponse<BookResponse>> → .data.data
    result.value = res.data.data || null
  } finally { loading.value = false }
}

function handleSearch() {
  query.value = { ...query.value, keyword: searchInput.value || undefined, page: 0 }
  fetchBooks()
}

function handlePageChange(page: number) {
  query.value.page = page
  fetchBooks()
}

async function deleteBook(id: number) {
  if (!confirm('Yakin ingin menghapus buku ini?')) return
  deleting.value = id
  try {
    await booksApi.delete(id)
    success('Buku berhasil dihapus')
    if (result.value?.content.length === 1 && query.value.page! > 0) {
      query.value.page!--
    }
    fetchBooks()
  } catch { error('Gagal', 'Tidak dapat menghapus buku') }
  finally { deleting.value = null }
}
</script>

<template>
  <div>
    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
      <div>
        <h1 class="text-2xl font-bold text-[#3A2A1E]">Kelola Buku</h1>
        <p class="text-[#A97C55] text-sm mt-1">Total {{ result?.totalElements || 0 }} buku terdaftar</p>
      </div>
      <RouterLink to="/admin/books/new" class="px-4 py-2 bg-[#8B2121] !text-[#FAF6EE] hover:bg-[#9E2B2B] text-[#3A2A1E] font-semibold rounded-xl transition-colors flex items-center gap-2">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>
        Tambah Buku
      </RouterLink>
    </div>

    <!-- Filter & Search -->
    <div class="glass-card rounded-2xl p-4 mb-6 flex flex-wrap gap-4">
      <form @submit.prevent="handleSearch" class="flex-1 min-w-[200px] relative">
        <input v-model="searchInput" type="text" placeholder="Cari judul, ISBN..."
          class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] transition-colors" />
        <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A97C55]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
      </form>
      <select v-model="query.categoryId" @change="() => { query.page = 0; fetchBooks() }"
        class="bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] min-w-[150px]">
        <option :value="undefined">Semua Kategori</option>
        <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
      </select>
      <select v-model="query.authorId" @change="() => { query.page = 0; fetchBooks() }"
        class="bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] min-w-[150px]">
        <option :value="undefined">Semua Penulis</option>
        <option v-for="a in authors" :key="a.id" :value="a.id">{{ a.name }}</option>
      </select>
    </div>

    <!-- Data Table -->
    <div class="glass-card rounded-2xl overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-[#EDE2C8]/50 text-[#8A5E35] text-sm border-b border-[#E0D0AC]/50">
              <th class="px-6 py-4 font-semibold whitespace-nowrap">BUKU</th>
              <th class="px-6 py-4 font-semibold whitespace-nowrap">KATEGORI & PENULIS</th>
              <th class="px-6 py-4 font-semibold whitespace-nowrap">HARGA & STOK</th>
              <th class="px-6 py-4 font-semibold whitespace-nowrap">AKSI</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-700/50">
            <tr v-if="loading" v-for="i in 5" :key="i" class="animate-pulse">
              <td class="px-6 py-4"><div class="flex items-center gap-3"><div class="w-10 h-14 bg-[#E0D0AC] rounded-lg" /><div class="space-y-2"><div class="w-32 h-4 bg-[#E0D0AC] rounded" /><div class="w-20 h-3 bg-[#E0D0AC] rounded" /></div></div></td>
              <td class="px-6 py-4"><div class="space-y-2"><div class="w-24 h-4 bg-[#E0D0AC] rounded" /><div class="w-32 h-3 bg-[#E0D0AC] rounded" /></div></td>
              <td class="px-6 py-4"><div class="space-y-2"><div class="w-20 h-4 bg-[#E0D0AC] rounded" /><div class="w-16 h-3 bg-[#E0D0AC] rounded" /></div></td>
              <td class="px-6 py-4"><div class="w-16 h-8 bg-[#E0D0AC] rounded-lg" /></td>
            </tr>

            <tr v-else-if="result?.content?.length === 0">
              <td colspan="4" class="px-6 py-12 text-center text-[#A97C55]">Tidak ada buku ditemukan.</td>
            </tr>

            <tr v-else v-for="book in result?.content" :key="book.id" class="hover:bg-[#EDE2C8]/20 transition-colors">
              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <!-- ⚠️ Field: coverImage -->
                  <div class="w-10 h-14 rounded-lg bg-[#EDE2C8] overflow-hidden flex-shrink-0">
                    <img v-if="book.coverImage" :src="book.coverImage" class="w-full h-full object-cover" />
                  </div>
                  <div>
                    <RouterLink :to="`/books/${book.id}`" class="text-[#3A2A1E] font-semibold text-sm hover:text-indigo-300 line-clamp-1">{{ book.title }}</RouterLink>
                    <p class="text-[#A97C55] text-xs mt-0.5">ISBN: {{ book.isbn || '-' }}</p>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4">
                <!-- ⚠️ categoryName & authorName adalah flat string -->
                <p class="text-[#3A2A1E] text-sm font-medium">{{ book.categoryName }}</p>
                <p class="text-[#A97C55] text-xs mt-0.5">{{ book.authorName }}</p>
              </td>
              <td class="px-6 py-4">
                <p class="text-[#8B2121] font-bold text-sm">{{ formatCurrency(book.price) }}</p>
                <p class="text-xs mt-0.5" :class="book.stock > 0 ? 'text-emerald-400' : 'text-red-400'">Stok: {{ book.stock }}</p>
              </td>
              <td class="px-6 py-4">
                <div class="flex items-center gap-2">
                  <RouterLink :to="`/admin/books/${book.id}/edit`" class="p-2 text-[#8A5E35] hover:text-[#8B2121] hover:bg-indigo-400/10 rounded-lg transition-colors">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </RouterLink>
                  <button @click="deleteBook(book.id)" :disabled="deleting === book.id"
                    class="p-2 text-[#8A5E35] hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors disabled:opacity-50">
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
  </div>
</template>
