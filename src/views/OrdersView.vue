<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { ordersApi } from '@/api'
import { formatCurrency, formatDate, getStatusLabel, getStatusColor } from '@/utils/formatters'
import type { OrderResponse } from '@/types'

const orders = ref<OrderResponse[]>([])
const loading = ref(true)
const filterStatus = ref('')

onMounted(async () => {
  try {
    const res = await ordersApi.getAll()
    // ApiResponse<OrderResponse[]> → .data.data
    orders.value = res.data.data || []
  } finally {
    loading.value = false 
  }
})

const filteredOrders = computed(() => {
  if (!filterStatus.value) return orders.value
  return orders.value.filter((o: OrderResponse) => o.status === filterStatus.value)
})

const statusOptions = [
  { value: '', label: 'Semua' },
  { value: 'PENDING', label: 'Menunggu' },
  { value: 'PAID', label: 'Dibayar' },
  { value: 'PROCESSING', label: 'Diproses' },
  { value: 'SHIPPED', label: 'Dikirim' },
  { value: 'DELIVERED', label: 'Terkirim' },
  { value: 'COMPLETED', label: 'Selesai' },
  { value: 'CANCELLED', label: 'Dibatalkan' },
]
</script>

<template>
  <div class="bg-gray-50 min-h-screen py-10">
    <div class="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8">
      <h1 class="text-2xl font-bold text-gray-900 mb-6">Riwayat Pesanan</h1>

      <!-- Filter Status -->
      <div class="flex flex-wrap gap-2 mb-6">
        <button v-for="opt in statusOptions" :key="opt.value"
          @click="filterStatus = opt.value"
          :class="['px-4 py-2 rounded-full text-sm font-medium transition-colors border', filterStatus === opt.value ? 'bg-[#0056A3] border-[#0056A3] text-white' : 'bg-white border-gray-300 text-gray-600 hover:border-gray-400 hover:text-gray-900']">
          {{ opt.label }}
        </button>
      </div>

      <div v-if="loading" class="space-y-4">
        <div v-for="i in 3" :key="i" class="bg-white border border-gray-200 rounded-lg p-6 animate-pulse">
          <div class="h-4 bg-gray-200 rounded w-1/4 mb-3" />
          <div class="h-3 bg-gray-200 rounded w-1/3" />
        </div>
      </div>

      <div v-else-if="filteredOrders.length === 0" class="text-center py-20 bg-white border border-gray-200 rounded-lg">
        <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
        </div>
        <p class="text-gray-500 font-medium mb-4">Belum ada pesanan</p>
        <RouterLink to="/books" class="btn btn-primary !px-6 !py-2.5">Mulai Belanja</RouterLink>
      </div>

      <div v-else class="space-y-4">
        <RouterLink v-for="order in filteredOrders" :key="order.id" :to="`/orders/${order.id}`"
          class="block bg-white border border-gray-200 rounded-lg p-6 hover:border-[#0056A3] transition-colors group shadow-sm hover:shadow-md">
          <div class="flex items-center justify-between">
            <div>
              <p class="font-bold text-gray-900 group-hover:text-[#0056A3] transition-colors">
                {{ order.titleSummary || `Pesanan #${order.id}` }}
              </p>
              <p class="text-gray-500 text-xs mt-1">{{ formatDate(order.orderedAt) }}</p>
            </div>
            <div class="text-right">
              <span :class="['px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider', getStatusColor(order.status)]">
                {{ getStatusLabel(order.status) }}
              </span>
              <p class="text-gray-900 font-bold mt-3 text-lg">{{ formatCurrency(order.totalAmount) }}</p>
            </div>
          </div>
        </RouterLink>
      </div>
    </div>
  </div>
</template>
