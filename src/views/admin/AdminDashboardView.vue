<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { reportsApi, ordersApi, usersApi } from '@/api'
import { formatCurrency, formatDate, getStatusLabel, getStatusColor } from '@/utils/formatters'
import type { AggregateReportResponse, OrderResponse, UserResponse } from '@/types'
// Chart.js requires explicit register
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Title, Tooltip, Legend, ArcElement, Filler
} from 'chart.js'
import { Line } from 'vue-chartjs'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, ArcElement, Filler)

const report = ref<AggregateReportResponse | null>(null)
const recentOrders = ref<OrderResponse[]>([])
const recentUsers = ref<UserResponse[]>([])
const loading = ref(true)

onMounted(async () => {
  try {
    const [reportRes, ordersRes, usersRes] = await Promise.all([
      reportsApi.getAggregate(),
      ordersApi.search({ page: 0, size: 5, sort: 'orderedAt,desc' }),
      usersApi.search({ page: 0, size: 5, sort: 'id,desc' })
    ])
    report.value = reportRes.data.data
    recentOrders.value = ordersRes.data.data?.content || []
    recentUsers.value = usersRes.data.data?.content || []
  } finally {
    loading.value = false
  }
})

// Chart configs — backend field: revenue (bukan totalRevenue)
const revenueChartData = computed(() => ({
  labels: report.value?.monthlyRevenue.map(m => m.month) || [],
  datasets: [{
    label: 'Pendapatan (Rp)',
    data: report.value?.monthlyRevenue.map(m => m.revenue) || [],
    borderColor: '#818cf8', backgroundColor: 'rgba(129, 140, 248, 0.1)',
    tension: 0.4, fill: true
  }]
}))

const chartOptions = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
    x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
  }
}
</script>

<template>
  <div class="space-y-8">
    <div>
      <h1 class="text-2xl font-bold text-[#3A2A1E]">Dashboard Overview</h1>
      <p class="text-[#A97C55] text-sm mt-1">Ringkasan performa toko buku Anda.</p>
    </div>

    <!-- Metrics Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="glass-card rounded-2xl p-6">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-[#8B2121]">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
          </div>
        </div>
        <p class="text-[#8A5E35] text-sm font-medium">Total Pesanan</p>
        <!-- Backend: orderMetrics.totalOrders -->
        <p class="text-2xl font-bold text-[#3A2A1E] mt-1">{{ loading ? '...' : (report?.orderMetrics.totalOrders || 0) }}</p>
      </div>
      <div class="glass-card rounded-2xl p-6">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
        </div>
        <p class="text-[#8A5E35] text-sm font-medium">Pesanan Pending</p>
        <!-- Backend: orderMetrics.pendingOrders -->
        <p class="text-2xl font-bold text-[#3A2A1E] mt-1">{{ loading ? '...' : (report?.orderMetrics.pendingOrders || 0) }}</p>
      </div>
      <div class="glass-card rounded-2xl p-6">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
        </div>
        <p class="text-[#8A5E35] text-sm font-medium">Pesanan Dibayar</p>
        <!-- Backend: orderMetrics.paidOrders -->
        <p class="text-2xl font-bold text-[#3A2A1E] mt-1">{{ loading ? '...' : (report?.orderMetrics.paidOrders || 0) }}</p>
      </div>
      <div class="glass-card rounded-2xl p-6">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
          </div>
        </div>
        <p class="text-[#8A5E35] text-sm font-medium">Pelanggan Aktif (30 hari)</p>
        <!-- Backend: activeCustomers.activeCustomersLast30Days -->
        <p class="text-2xl font-bold text-[#3A2A1E] mt-1">{{ loading ? '...' : (report?.activeCustomers.activeCustomersLast30Days || 0) }}</p>
      </div>
    </div>

    <!-- Charts Section -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 glass-card rounded-2xl p-6">
        <h3 class="text-lg font-bold text-[#3A2A1E] mb-6">Tren Pendapatan Bulanan</h3>
        <div class="h-72">
          <Line v-if="!loading && report?.monthlyRevenue.length" :data="revenueChartData" :options="chartOptions" />
          <div v-else class="w-full h-full flex items-center justify-center text-[#A97C55]">{{ loading ? 'Memuat grafik...' : 'Tidak ada data pendapatan' }}</div>
        </div>
      </div>
      <div class="glass-card rounded-2xl p-6">
        <h3 class="text-lg font-bold text-[#3A2A1E] mb-6">Statistik Konversi</h3>
        <div class="space-y-4">
          <div v-if="loading" v-for="i in 3" :key="i" class="h-12 bg-[#EDE2C8] rounded animate-pulse" />
          <template v-else-if="report?.conversionMetrics">
            <!-- Backend: totalViews, totalPurchases, conversionRate -->
            <div class="flex items-center justify-between p-3 bg-indigo-500/10 rounded-xl border border-[#8B2121]/20">
              <span class="text-[#6B4226] text-sm">Total Views</span>
              <span class="text-[#8B2121] font-bold">{{ report.conversionMetrics.totalViews.toLocaleString() }}</span>
            </div>
            <div class="flex items-center justify-between p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
              <span class="text-[#6B4226] text-sm">Total Pembelian</span>
              <span class="text-emerald-400 font-bold">{{ report.conversionMetrics.totalPurchases.toLocaleString() }}</span>
            </div>
            <div class="flex items-center justify-between p-3 bg-amber-500/10 rounded-xl border border-amber-500/20">
              <span class="text-[#6B4226] text-sm">Conversion Rate</span>
              <span class="text-amber-400 font-bold">{{ (report.conversionMetrics.conversionRate * 100).toFixed(1) }}%</span>
            </div>
          </template>
          <div v-else class="text-center py-4 text-[#A97C55] text-sm">Tidak ada data</div>
        </div>
      </div>
    </div>

    <!-- Recent Orders & Users -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Recent Orders -->
      <div class="glass-card rounded-2xl p-6">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-lg font-bold text-[#3A2A1E]">Pesanan Terbaru</h3>
        </div>
        <div class="space-y-3">
          <div v-if="loading" v-for="i in 5" :key="i" class="h-14 bg-[#EDE2C8] rounded animate-pulse" />
          <div v-else v-for="order in recentOrders" :key="order.id" class="flex items-center justify-between p-3 rounded-xl hover:bg-[#EDE2C8] transition-colors">
            <div>
              <p class="text-[#3A2A1E] font-semibold text-sm">#{{ order.id }} - {{ order.userFullName }}</p>
              <p class="text-[#A97C55] text-xs mt-0.5">{{ formatDate(order.orderedAt) }}</p>
            </div>
            <div class="text-right">
              <span :class="['px-2 py-0.5 rounded-md text-xs font-semibold', getStatusColor(order.status)]">
                {{ getStatusLabel(order.status) }}
              </span>
              <p class="text-[#3A2A1E] font-bold text-sm mt-1">{{ formatCurrency(order.totalAmount) }}</p>
            </div>
          </div>
          <div v-if="!loading && recentOrders.length === 0" class="text-center py-8 text-[#A97C55] text-sm">Belum ada pesanan</div>
        </div>
      </div>

      <!-- Recent Users -->
      <div class="glass-card rounded-2xl p-6">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-lg font-bold text-[#3A2A1E]">Pengguna Baru</h3>
        </div>
        <div class="space-y-3">
          <div v-if="loading" v-for="i in 5" :key="i" class="h-14 bg-[#EDE2C8] rounded animate-pulse" />
          <div v-else v-for="user in recentUsers" :key="user.id" class="flex items-center gap-3 p-3 rounded-xl hover:bg-[#EDE2C8] transition-colors">
            <div class="w-10 h-10 rounded-full bg-[#E0D0AC] flex items-center justify-center text-[#6B4226] font-bold text-sm">
              {{ (user.name || 'U').charAt(0).toUpperCase() }}
            </div>
            <div>
              <p class="text-[#3A2A1E] font-semibold text-sm">{{ user.name }}</p>
              <p class="text-[#A97C55] text-xs mt-0.5">{{ user.email }}</p>
            </div>
            <span class="ml-auto text-xs px-2 py-1 rounded bg-[#EDE2C8] text-[#8A5E35] capitalize">
              {{ (user.role || '').replace('ROLE_', '') }}
            </span>
          </div>
          <div v-if="!loading && recentUsers.length === 0" class="text-center py-8 text-[#A97C55] text-sm">Belum ada pengguna</div>
        </div>
      </div>
    </div>
  </div>
</template>
