<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ordersApi } from '@/api'
import { useNotification } from '@/composables/useNotification'
import { formatCurrency, formatDate, getStatusLabel, getStatusColor } from '@/utils/formatters'
import AppPagination from '@/components/ui/AppPagination.vue'
import type { OrderResponse, PageResponse } from '@/types'

const { success, error } = useNotification()

const result = ref<PageResponse<OrderResponse> | null>(null)
const loading = ref(true)

const query = ref({ page: 0, size: 10, status: '' })

const statusOptions = [
  { value: '', label: 'Semua Status' },
  { value: 'PENDING', label: 'Menunggu Pembayaran' },
  { value: 'PAID', label: 'Dibayar' },
  { value: 'PROCESSING', label: 'Diproses' },
  { value: 'SHIPPED', label: 'Dikirim' },
  { value: 'DELIVERED', label: 'Selesai' },
  { value: 'CANCELLED', label: 'Dibatalkan' },
]

onMounted(fetchOrders)

async function fetchOrders() {
  loading.value = true
  try {
    const res = await ordersApi.search(query.value)
    // ApiResponse<PageResponse<OrderResponse>> → .data.data
    result.value = res.data.data || null
  } finally { loading.value = false }
}

function handlePageChange(page: number) {
  query.value.page = page
  fetchOrders()
}

async function updateStatus(id: number, status: string) {
  try {
    await ordersApi.updateStatus(id, { status })
    success('Status pesanan diperbarui')
    fetchOrders()
  } catch { error('Gagal', 'Tidak dapat memperbarui status') }
}
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-[#3A2A1E]">Kelola Pesanan</h1>
        <p class="text-[#A97C55] text-sm mt-1">Total {{ result?.totalElements || 0 }} pesanan</p>
      </div>
    </div>

    <!-- Filter -->
    <div class="glass-card rounded-2xl p-4 mb-6 flex items-center gap-4">
      <select v-model="query.status" @change="() => { query.page = 0; fetchOrders() }"
        class="bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] min-w-[200px]">
        <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
      </select>
    </div>

    <!-- Table -->
    <div class="glass-card rounded-2xl overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-[#EDE2C8]/50 text-[#8A5E35] text-sm border-b border-[#E0D0AC]/50">
              <th class="px-6 py-4 font-semibold whitespace-nowrap">ID PESANAN</th>
              <th class="px-6 py-4 font-semibold whitespace-nowrap">PELANGGAN</th>
              <th class="px-6 py-4 font-semibold whitespace-nowrap">TANGGAL</th>
              <th class="px-6 py-4 font-semibold whitespace-nowrap">TOTAL</th>
              <th class="px-6 py-4 font-semibold whitespace-nowrap">STATUS</th>
              <th class="px-6 py-4 font-semibold whitespace-nowrap text-right">AKSI</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-700/50">
            <tr v-if="loading" v-for="i in 5" :key="i" class="animate-pulse">
              <td class="px-6 py-4"><div class="h-4 bg-[#E0D0AC] rounded w-16" /></td>
              <td class="px-6 py-4"><div class="h-4 bg-[#E0D0AC] rounded w-32" /></td>
              <td class="px-6 py-4"><div class="h-4 bg-[#E0D0AC] rounded w-24" /></td>
              <td class="px-6 py-4"><div class="h-4 bg-[#E0D0AC] rounded w-20" /></td>
              <td class="px-6 py-4"><div class="h-6 bg-[#E0D0AC] rounded-full w-24" /></td>
              <td class="px-6 py-4"></td>
            </tr>

            <tr v-else-if="result?.content?.length === 0">
              <td colspan="6" class="px-6 py-12 text-center text-[#A97C55]">Tidak ada pesanan ditemukan.</td>
            </tr>

            <tr v-else v-for="order in result?.content" :key="order.id" class="hover:bg-[#EDE2C8]/20 transition-colors">
              <td class="px-6 py-4 font-semibold text-[#3A2A1E]">#{{ order.id }}</td>
              <td class="px-6 py-4 text-[#6B4226]">{{ order.userFullName }}</td>
              <!-- ⚠️ orderedAt -->
              <td class="px-6 py-4 text-[#8A5E35] text-sm">{{ formatDate(order.orderedAt) }}</td>
              <td class="px-6 py-4 font-bold text-[#8B2121]">{{ formatCurrency(order.totalAmount) }}</td>
              <td class="px-6 py-4">
                <span :class="['px-3 py-1 rounded-full text-xs font-semibold', getStatusColor(order.status)]">
                  {{ getStatusLabel(order.status) }}
                </span>
              </td>
              <td class="px-6 py-4 text-right">
                <select :value="order.status" @change="e => updateStatus(order.id, (e.target as HTMLSelectElement).value)"
                  class="bg-[#EDE2C8] border border-[#E0D0AC] text-[#6B4226] text-xs rounded-lg px-2 py-1 focus:outline-none focus:border-[#8B2121]">
                  <option v-for="opt in statusOptions.slice(1)" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                </select>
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
