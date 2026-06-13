<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { categoriesApi, authorsApi } from '@/api'
import type { CategoryResponse, AuthorResponse, BookQueryParams } from '@/types'

interface Props {
  modelValue: BookQueryParams
}

const props = defineProps<Props>()
const emit = defineEmits<{ 'update:modelValue': [value: BookQueryParams] }>()

const categories = ref<CategoryResponse[]>([])
const authors = ref<AuthorResponse[]>([])

function update(partial: Partial<BookQueryParams>) {
  emit('update:modelValue', { ...props.modelValue, ...partial, page: 0 })
}

onMounted(async () => {
  try {
    const [c, a] = await Promise.all([categoriesApi.getAll(), authorsApi.getAll()])
    categories.value = c.data.data || []
    authors.value = a.data.data || []
  } catch (error) {
    console.error('Failed to load filter data', error)
  }
})
</script>

<template>
  <aside class="space-y-5">
    <!-- Categories -->
    <div class="glass-card rounded-2xl p-4">
      <h3 class="text-sm font-semibold text-[#3A2A1E] mb-3 flex items-center gap-2">
        <svg class="w-4 h-4 text-[#8B2121]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
        Kategori
      </h3>
      <div class="space-y-1">
        <button
          @click="update({ categoryId: undefined })"
          :class="[
            'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
            !modelValue.categoryId ? 'bg-[#8B2121] !text-[#FAF6EE] text-[#3A2A1E] font-medium' : 'text-[#8A5E35] hover:bg-[#EDE2C8] hover:text-[#3A2A1E]',
          ]"
        >
          Semua Kategori
        </button>
        <button
          v-for="cat in categories"
          :key="cat.id"
          @click="update({ categoryId: cat.id })"
          :class="[
            'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
            modelValue.categoryId === cat.id ? 'bg-[#8B2121] !text-[#FAF6EE] text-[#3A2A1E] font-medium' : 'text-[#8A5E35] hover:bg-[#EDE2C8] hover:text-[#3A2A1E]',
          ]"
        >
          {{ cat.name }}
        </button>
      </div>
    </div>

    <!-- Authors -->
    <div class="glass-card rounded-2xl p-4">
      <h3 class="text-sm font-semibold text-[#3A2A1E] mb-3 flex items-center gap-2">
        <svg class="w-4 h-4 text-[#8B2121]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        Penulis
      </h3>
      <div class="space-y-1 max-h-56 overflow-y-auto pr-1">
        <button
          @click="update({ authorId: undefined })"
          :class="[
            'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
            !modelValue.authorId ? 'bg-[#8B2121] !text-[#FAF6EE] text-[#3A2A1E] font-medium' : 'text-[#8A5E35] hover:bg-[#EDE2C8] hover:text-[#3A2A1E]',
          ]"
        >
          Semua Penulis
        </button>
        <button
          v-for="author in authors"
          :key="author.id"
          @click="update({ authorId: author.id })"
          :class="[
            'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
            modelValue.authorId === author.id ? 'bg-[#8B2121] !text-[#FAF6EE] text-[#3A2A1E] font-medium' : 'text-[#8A5E35] hover:bg-[#EDE2C8] hover:text-[#3A2A1E]',
          ]"
        >
          {{ author.name }}
        </button>
      </div>
    </div>

    <!-- Price Range -->
    <div class="glass-card rounded-2xl p-4">
      <h3 class="text-sm font-semibold text-[#3A2A1E] mb-3">Rentang Harga</h3>
      <div class="grid grid-cols-2 gap-2">
        <div>
          <label class="text-xs text-[#A97C55] mb-1 block">Min (Rp)</label>
          <input
            type="number"
            :value="modelValue.minPrice"
            @change="update({ minPrice: Number(($event.target as HTMLInputElement).value) || undefined })"
            placeholder="0"
            class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-lg px-2.5 py-1.5 text-sm text-[#3A2A1E] placeholder-slate-600 focus:outline-none focus:border-[#8B2121]"
          />
        </div>
        <div>
          <label class="text-xs text-[#A97C55] mb-1 block">Max (Rp)</label>
          <input
            type="number"
            :value="modelValue.maxPrice"
            @change="update({ maxPrice: Number(($event.target as HTMLInputElement).value) || undefined })"
            placeholder="∞"
            class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-lg px-2.5 py-1.5 text-sm text-[#3A2A1E] placeholder-slate-600 focus:outline-none focus:border-[#8B2121]"
          />
        </div>
      </div>
    </div>

    <!-- Sort -->
    <div class="glass-card rounded-2xl p-4">
      <h3 class="text-sm font-semibold text-[#3A2A1E] mb-3">Urutkan</h3>
      <select
        :value="modelValue.sort"
        @change="update({ sort: ($event.target as HTMLSelectElement).value })"
        class="w-full bg-[#FAF6EE] border border-[#E0D0AC]/50 rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] focus:bg-[#EDE2C8] transition-colors"
      >
        <option value="">Terbaru</option>
        <option value="price,asc">Harga Terendah</option>
        <option value="price,desc">Harga Tertinggi</option>
        <option value="rating,desc">Rating Tertinggi</option>
        <option value="title,asc">A - Z</option>
      </select>
    </div>

    <!-- Reset -->
    <button
      @click="emit('update:modelValue', {})"
      class="w-full py-2.5 rounded-xl text-sm text-[#8A5E35] border border-[#E0D0AC] hover:border-red-500/50 hover:text-red-400 transition-colors"
    >
      Reset Filter
    </button>
  </aside>
</template>
