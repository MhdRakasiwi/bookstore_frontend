<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { booksApi, categoriesApi, authorsApi } from '@/api'
import type { BookResponse, PageResponse, CategoryResponse, AuthorResponse, BookQueryParams } from '@/types'
import BookCard from '@/components/books/BookCard.vue'
import AppPagination from '@/components/ui/AppPagination.vue'

const route = useRoute()
const result = ref<PageResponse<BookResponse> | null>(null)
const categories = ref<CategoryResponse[]>([])
const authors = ref<AuthorResponse[]>([])
const loading = ref(true)

const query = ref<BookQueryParams>({
  page: 0,
  size: 20, // Gramedia shows 20 per page
  keyword: (route.query.keyword as string) || (route.query.search as string) || undefined,
  categoryId: route.query.categoryId ? Number(route.query.categoryId) : undefined,
  authorId: undefined,
  minPrice: undefined,
  maxPrice: undefined,
})

async function fetchBooks() {
  loading.value = true
  try {
    const params: BookQueryParams = { ...query.value }
    const res = await booksApi.search(params)
    result.value = res.data.data || null
  } catch { result.value = null }
  finally { loading.value = false }
}

async function loadFilters() {
  const [catRes, authRes] = await Promise.all([
    categoriesApi.getAll(),
    authorsApi.getAll(),
  ])
  categories.value = catRes.data.data || []
  authors.value = authRes.data.data || []
}

function handlePageChange(page: number) {
  query.value = { ...query.value, page }
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function clearFilter(key: keyof BookQueryParams) {
  query.value = { ...query.value, [key]: undefined, page: 0 }
}

watch(query, fetchBooks, { deep: true })
onMounted(() => { fetchBooks(); loadFilters() })

const getCategoryName = (id?: number) => categories.value.find(c => c.id === id)?.name
const getAuthorName = (id?: number) => authors.value.find(a => a.id === id)?.name
</script>

<template>
  <div class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
    
    <div class="flex flex-col lg:flex-row gap-8 items-start">
      
      <!-- ── Sidebar Filter ── -->
      <aside class="w-full lg:w-64 shrink-0 hidden lg:block">
        <h2 class="text-lg font-bold text-gray-900 mb-6">Filter</h2>

        <!-- Kategori -->
        <div class="mb-6">
          <h3 class="font-bold text-gray-900 mb-3 text-sm flex justify-between items-center cursor-pointer">
            Kategori
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" /></svg>
          </h3>
          <div class="flex flex-col gap-2 pl-2 border-l-2 border-gray-100 max-h-[300px] overflow-y-auto pr-2">
            <label class="flex items-center gap-3 cursor-pointer group">
              <input type="radio" :checked="!query.categoryId" @change="query = { ...query, categoryId: undefined, page: 0 }" name="category" class="w-4 h-4 text-[#0056A3] border-gray-300 focus:ring-[#0056A3]" />
              <span class="text-sm text-gray-600 group-hover:text-gray-900">Semua Kategori</span>
            </label>
            <label v-for="cat in categories" :key="cat.id" class="flex items-center gap-3 cursor-pointer group">
              <input type="radio" :checked="query.categoryId === cat.id" @change="query = { ...query, categoryId: cat.id, page: 0 }" name="category" class="w-4 h-4 text-[#0056A3] border-gray-300 focus:ring-[#0056A3]" />
              <span class="text-sm text-gray-600 group-hover:text-gray-900">{{ cat.name }}</span>
            </label>
          </div>
        </div>

        <hr class="border-gray-200 mb-6" />

        <!-- Penulis -->
        <div class="mb-6">
          <h3 class="font-bold text-gray-900 mb-3 text-sm flex justify-between items-center cursor-pointer">
            Penulis
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" /></svg>
          </h3>
          <div class="flex flex-col gap-2 pl-2 border-l-2 border-gray-100 max-h-60 overflow-y-auto">
            <label class="flex items-center gap-3 cursor-pointer group">
              <input type="radio" :checked="!query.authorId" @change="query = { ...query, authorId: undefined, page: 0 }" name="author" class="w-4 h-4 text-[#0056A3] border-gray-300 focus:ring-[#0056A3]" />
              <span class="text-sm text-gray-600 group-hover:text-gray-900">Semua Penulis</span>
            </label>
            <label v-for="author in authors" :key="author.id" class="flex items-center gap-3 cursor-pointer group">
              <input type="radio" :checked="query.authorId === author.id" @change="query = { ...query, authorId: author.id, page: 0 }" name="author" class="w-4 h-4 text-[#0056A3] border-gray-300 focus:ring-[#0056A3]" />
              <span class="text-sm text-gray-600 group-hover:text-gray-900 truncate">{{ author.name }}</span>
            </label>
          </div>
        </div>

        <hr class="border-gray-200 mb-6" />

        <!-- Harga -->
        <div class="mb-6">
          <h3 class="font-bold text-gray-900 mb-3 text-sm flex justify-between items-center cursor-pointer">
            Harga
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" /></svg>
          </h3>
          <div class="flex flex-col gap-2">
            <div class="relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">Rp</span>
              <input :value="query.minPrice" @change="e => query = { ...query, minPrice: Number((e.target as HTMLInputElement).value) || undefined, page: 0 }" type="number" placeholder="Min" class="w-full bg-white border border-gray-300 rounded-md pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:border-[#0056A3]" />
            </div>
            <div class="relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">Rp</span>
              <input :value="query.maxPrice" @change="e => query = { ...query, maxPrice: Number((e.target as HTMLInputElement).value) || undefined, page: 0 }" type="number" placeholder="Max" class="w-full bg-white border border-gray-300 rounded-md pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:border-[#0056A3]" />
            </div>
          </div>
        </div>
      </aside>

      <!-- ── Main Content Area ── -->
      <div class="flex-1 min-w-0">

        <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <p class="text-sm italic text-gray-500 mb-2">
              Menampilkan {{ result?.content?.length || 0 }} dari {{ result?.totalElements || 0 }} hasil pencarian {{ query.keyword ? `untuk "${query.keyword}"` : '' }}
            </p>
            
            <!-- Active Filter Pills -->
            <div class="flex flex-wrap gap-2">
              <button v-if="query.keyword" @click="clearFilter('keyword')" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 text-sm font-medium text-gray-700 hover:bg-gray-200">
                <span class="w-4 h-4 bg-gray-300 rounded-full flex items-center justify-center text-[10px] text-gray-600">✕</span>
                "{{ query.keyword }}"
              </button>
              <button v-if="query.categoryId" @click="clearFilter('categoryId')" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 text-sm font-medium text-gray-700 hover:bg-gray-200">
                <span class="w-4 h-4 bg-gray-300 rounded-full flex items-center justify-center text-[10px] text-gray-600">✕</span>
                Kategori: {{ getCategoryName(query.categoryId) }}
              </button>
              <button v-if="query.authorId" @click="clearFilter('authorId')" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 text-sm font-medium text-gray-700 hover:bg-gray-200">
                <span class="w-4 h-4 bg-gray-300 rounded-full flex items-center justify-center text-[10px] text-gray-600">✕</span>
                Penulis: {{ getAuthorName(query.authorId) }}
              </button>
            </div>
          </div>
          
          <div class="relative shrink-0 w-48 mt-2">
            <select 
              @change="e => query = { ...query, sort: (e.target as HTMLSelectElement).value || undefined, page: 0 }"
              class="w-full appearance-none bg-white border border-gray-300 rounded-md px-4 py-2 pr-10 text-sm font-medium text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#0056A3] focus:border-[#0056A3] cursor-pointer"
            >
              <option value="">Paling Relevan</option>
              <option value="price">Harga Terendah</option>
              <option value="price,desc">Harga Tertinggi</option>
              <option value="title">Abjad A - Z</option>
              <option value="publicationYear,desc">Tahun Terbaru</option>
            </select>
            <span class="absolute -top-2 left-3 text-[10px] text-gray-500 pointer-events-none bg-white px-1">Urutkan</span>
            <svg class="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" /></svg>
          </div>
        </div>

        <!-- ── Books Grid ── -->
        <div v-if="loading" class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          <div v-for="i in 10" :key="i" class="skeleton h-[320px] rounded-lg" />
        </div>

        <template v-else-if="result && result.content && result.content.length > 0">
          <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            <BookCard v-for="book in result.content" :key="book.id" :book="book" />
          </div>
          
          <div class="mt-12 flex justify-center">
            <AppPagination :current-page="result.page" :total-pages="result.totalPages" @change="handlePageChange" />
          </div>
        </template>

        <!-- Empty State -->
        <div v-else class="text-center py-20 bg-white border border-gray-200 rounded-xl mt-4">
          <h3 class="text-lg font-bold text-gray-900 mb-2">Buku Tidak Ditemukan</h3>
          <p class="text-sm text-gray-500 mb-6">Kami tidak dapat menemukan produk yang sesuai dengan filter Anda.</p>
          <button @click="query = { page: 0, size: 20 }" class="btn btn-secondary">Hapus Semua Filter</button>
        </div>
        
      </div>
    </div>
  </div>
</template>
