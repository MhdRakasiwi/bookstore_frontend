<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { booksApi, uploadApi } from '@/api'
import { categoriesApi, authorsApi } from '@/api'
import { useNotification } from '@/composables/useNotification'
import { useRoute } from 'vue-router'
import type { BookRequest, CategoryResponse, AuthorResponse } from '@/types'

const router = useRouter()
const route = useRoute()
const { success, error } = useNotification()

const isEdit = route.params.id !== undefined
const bookId = isEdit ? Number(route.params.id) : null

const categories = ref<CategoryResponse[]>([])
const authors = ref<AuthorResponse[]>([])
const uploading = ref(false)
const saving = ref(false)

// ⚠️ Field: coverImage (bukan coverImageUrl)
const form = ref<BookRequest>({
  title: '', description: '', price: 0, stock: 0,
  isbn: '', language: 'Indonesia', publisher: '', publicationYear: new Date().getFullYear(),
  tags: '', coverImage: '',
  authorId: 0, categoryId: 0,
})

onMounted(async () => {
  const [catRes, authRes] = await Promise.all([
    categoriesApi.getAll(),
    authorsApi.getAll(),
  ])
  categories.value = catRes.data.data || []
  authors.value = authRes.data.data || []

  if (isEdit && bookId) {
    try {
      const res = await booksApi.getById(bookId)
      // ApiResponse<BookResponse> → .data.data
      const b = res.data.data
      form.value = {
        title: b.title,
        description: b.description || '',
        price: b.price,
        stock: b.stock,
        isbn: b.isbn || '',
        language: b.language || '',
        publisher: b.publisher || '',
        publicationYear: b.publicationYear || new Date().getFullYear(),
        tags: b.tags || '',
        coverImage: b.coverImage || '',  // ⚠️ coverImage, bukan coverImageUrl
        authorId: 0,  // Tidak ada authorId di response, perlu cari dari nama
        categoryId: 0,
      }
      // Coba match author dan category berdasarkan nama
      const matchedAuthor = authors.value.find(a => a.name === b.authorName)
      const matchedCat = categories.value.find(c => c.name === b.categoryName)
      if (matchedAuthor) form.value.authorId = matchedAuthor.id
      if (matchedCat) form.value.categoryId = matchedCat.id
    } catch { error('Gagal', 'Buku tidak ditemukan'); router.push('/admin/books') }
  }
})

async function handleCoverUpload(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  uploading.value = true
  try {
    const res = await uploadApi.uploadImage(file)
    // ApiResponse<{ url: string }> → .data.data.url
    form.value.coverImage = res.data.data.url
    success('Gambar berhasil diunggah')
  } catch { error('Gagal', 'Tidak dapat mengunggah gambar') }
  finally { uploading.value = false }
}

async function submit() {
  if (!form.value.authorId || !form.value.categoryId) {
    error('Validasi', 'Pilih penulis dan kategori')
    return
  }
  saving.value = true
  try {
    if (isEdit && bookId) {
      await booksApi.update(bookId, form.value)
      success('Buku berhasil diperbarui')
    } else {
      await booksApi.create(form.value)
      success('Buku berhasil ditambahkan')
    }
    router.push('/admin/books')
  } catch { error('Gagal', 'Tidak dapat menyimpan buku') }
  finally { saving.value = false }
}
</script>

<template>
  <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div class="flex items-center gap-4 mb-8">
      <button @click="router.back()" class="p-2 rounded-xl hover:bg-[#EDE2C8] text-[#8A5E35] hover:text-[#3A2A1E] transition-colors">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
      </button>
      <h1 class="text-2xl font-bold text-[#3A2A1E]">{{ isEdit ? 'Edit Buku' : 'Tambah Buku Baru' }}</h1>
    </div>

    <div class="glass-card rounded-2xl p-8 space-y-5">
      <!-- Cover Image Upload -->
      <div>
        <label class="block text-sm font-medium text-[#8A5E35] mb-2">Cover Buku</label>
        <div class="flex items-start gap-5">
          <div class="w-28 h-40 rounded-xl bg-[#EDE2C8] overflow-hidden flex-shrink-0 border border-[#E0D0AC]">
            <img v-if="form.coverImage" :src="form.coverImage" alt="Preview" class="w-full h-full object-cover" />
            <div v-else class="w-full h-full flex items-center justify-center text-[#C4A87A]">
              <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            </div>
          </div>
          <div class="flex-1 space-y-3">
            <input v-model="form.coverImage" type="url" placeholder="URL gambar cover..."
              class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] transition-colors" />
            <label class="inline-flex items-center gap-2 px-4 py-2 border border-dashed border-[#E0D0AC] hover:border-[#8B2121] text-[#8A5E35] hover:text-[#8B2121] text-sm rounded-xl cursor-pointer transition-colors" :class="uploading ? 'opacity-60' : ''">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
              {{ uploading ? 'Mengunggah...' : 'Upload dari Komputer' }}
              <input type="file" accept="image/*" @change="handleCoverUpload" class="hidden" :disabled="uploading" />
            </label>
          </div>
        </div>
      </div>

      <!-- Title -->
      <div>
        <label class="block text-sm font-medium text-[#8A5E35] mb-1.5">Judul Buku *</label>
        <input v-model="form.title" type="text" class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] transition-colors" />
      </div>

      <!-- Author + Category -->
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-[#8A5E35] mb-1.5">Penulis *</label>
          <select v-model="form.authorId" class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] transition-colors">
            <option :value="0" disabled>Pilih penulis...</option>
            <option v-for="a in authors" :key="a.id" :value="a.id">{{ a.name }}</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-[#8A5E35] mb-1.5">Kategori *</label>
          <select v-model="form.categoryId" class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] transition-colors">
            <option :value="0" disabled>Pilih kategori...</option>
            <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
      </div>

      <!-- Price + Stock -->
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-[#8A5E35] mb-1.5">Harga (Rp) *</label>
          <input v-model.number="form.price" type="number" min="0" class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] transition-colors" />
        </div>
        <div>
          <label class="block text-sm font-medium text-[#8A5E35] mb-1.5">Stok *</label>
          <input v-model.number="form.stock" type="number" min="0" class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] transition-colors" />
        </div>
      </div>

      <!-- ISBN + Publisher + Language + Year -->
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-[#8A5E35] mb-1.5">ISBN</label>
          <input v-model="form.isbn" type="text" class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] transition-colors" />
        </div>
        <div>
          <label class="block text-sm font-medium text-[#8A5E35] mb-1.5">Penerbit</label>
          <input v-model="form.publisher" type="text" class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] transition-colors" />
        </div>
        <div>
          <label class="block text-sm font-medium text-[#8A5E35] mb-1.5">Bahasa</label>
          <input v-model="form.language" type="text" class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] transition-colors" />
        </div>
        <div>
          <label class="block text-sm font-medium text-[#8A5E35] mb-1.5">Tahun Terbit</label>
          <input v-model.number="form.publicationYear" type="number" min="1900" :max="new Date().getFullYear() + 1" class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] transition-colors" />
        </div>
      </div>

      <!-- Description -->
      <div>
        <label class="block text-sm font-medium text-[#8A5E35] mb-1.5">Deskripsi</label>
        <textarea v-model="form.description" rows="4"
          class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] resize-none transition-colors" />
      </div>

      <!-- Tags -->
      <div>
        <label class="block text-sm font-medium text-[#8A5E35] mb-1.5">Tags</label>
        <input v-model="form.tags" type="text" placeholder="fiksi, petualangan, klasik..."
          class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] transition-colors" />
      </div>

      <!-- Actions -->
      <div class="flex gap-4 pt-2">
        <button @click="router.back()" class="flex-1 py-3 border border-[#E0D0AC] text-[#8A5E35] hover:text-[#3A2A1E] rounded-xl transition-colors">Batal</button>
        <button @click="submit" :disabled="saving"
          class="flex-1 py-3 bg-[#8B2121] !text-[#FAF6EE] hover:bg-[#9E2B2B] disabled:opacity-60 text-[#3A2A1E] font-bold rounded-xl transition-colors">
          {{ saving ? 'Menyimpan...' : (isEdit ? 'Perbarui Buku' : 'Tambah Buku') }}
        </button>
      </div>
    </div>
  </div>
</template>
