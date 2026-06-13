<script setup lang="ts">
interface Props {
  currentPage: number
  totalPages: number
}

const props = defineProps<Props>()
const emit = defineEmits<{ change: [page: number] }>()

function getPages(): (number | '...')[] {
  const pages: (number | '...')[] = []
  const total = props.totalPages
  const current = props.currentPage + 1 // Convert 0-indexed to 1-indexed for display

  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i)
  } else {
    pages.push(1)
    if (current > 3) pages.push('...')
    for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
      pages.push(i)
    }
    if (current < total - 2) pages.push('...')
    pages.push(total)
  }
  return pages
}
</script>

<template>
  <div v-if="totalPages > 1" class="flex items-center justify-center gap-1.5">
    <!-- Prev -->
    <button
      @click="emit('change', currentPage - 1)"
      :disabled="currentPage === 0"
      class="w-9 h-9 flex items-center justify-center rounded-xl border border-[#EDE2C8] bg-white text-[#6B4226] hover:border-[#C4A87A] hover:bg-[#FAF6EE] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
      </svg>
    </button>

    <!-- Pages -->
    <template v-for="page in getPages()" :key="page">
      <button
        v-if="page !== '...'"
        @click="emit('change', (page as number) - 1)"
        :class="[
          'w-9 h-9 flex items-center justify-center rounded-xl text-sm font-bold transition-all duration-200',
          currentPage === (page as number) - 1
            ? 'bg-[#8B2121] text-white shadow-md'
            : 'border border-[#EDE2C8] bg-white text-[#6B4226] hover:border-[#C4A87A] hover:bg-[#FAF6EE]',
        ]"
      >
        {{ page }}
      </button>
      <span v-else class="w-9 h-9 flex items-center justify-center text-[#A97C55]">...</span>
    </template>

    <!-- Next -->
    <button
      @click="emit('change', currentPage + 1)"
      :disabled="currentPage >= totalPages - 1"
      class="w-9 h-9 flex items-center justify-center rounded-xl border border-[#EDE2C8] bg-white text-[#6B4226] hover:border-[#C4A87A] hover:bg-[#FAF6EE] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
      </svg>
    </button>
  </div>
</template>
