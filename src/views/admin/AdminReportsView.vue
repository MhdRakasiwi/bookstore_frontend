<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { reportsApi } from '@/api'
import { Bar, Doughnut } from 'vue-chartjs'
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement,
  LineElement, Title, Tooltip, Legend, ArcElement, Filler,
} from 'chart.js'
import type { AggregateReportResponse } from '@/types'

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler)

const tab = ref<'revenue' | 'conversion' | 'customers'>('revenue')
const report = ref<AggregateReportResponse | null>(null)
const loading = ref(true)

onMounted(async () => {
  try {
    const r = await reportsApi.getAggregate()
    report.value = r.data.data
  } finally { loading.value = false }
})

// Backend field: revenue (bukan totalRevenue)
const barData = () => ({
  labels: report.value?.monthlyRevenue?.map(d => d.month) || [],
  datasets: [
    { label: 'Revenue', data: report.value?.monthlyRevenue?.map(d => d.revenue) || [], backgroundColor: 'rgba(99,102,241,0.7)', borderRadius: 6 },
  ],
})

// Backend fields: totalViews, totalPurchases
const convData = () => ({
  labels: ['Total Views', 'Total Pembelian'],
  datasets: [{ data: [
    report.value?.conversionMetrics?.totalViews || 0,
    report.value?.conversionMetrics?.totalPurchases || 0,
  ], backgroundColor: ['rgba(99,102,241,0.8)', 'rgba(16,185,129,0.8)'], borderWidth: 0 }],
})

const barOptions: any = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { labels: { color: '#94a3b8' } } },
  scales: {
    x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(100,116,139,0.1)' } },
    y: { ticks: { color: '#64748b', callback: (v: any) => `Rp${(v/1000000).toFixed(0)}jt` }, grid: { color: 'rgba(100,116,139,0.1)' } },
  },
}
const doughnutOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' as const, labels: { color: '#94a3b8', padding: 16 } } } }
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-xl font-bold text-[#3A2A1E]">Laporan & Analitik</h1>
      <p class="text-[#A97C55] text-sm mt-0.5">Data performa toko PageTurn</p>
    </div>

    <!-- Tabs -->
    <div class="flex gap-1 p-1 bg-[#EDE2C8] rounded-xl w-fit">
      <button v-for="t in [{ key: 'revenue', label: 'Revenue' }, { key: 'conversion', label: 'Konversi' }, { key: 'customers', label: 'Pelanggan Aktif' }]" :key="t.key"
        @click="tab = t.key as any"
        :class="['px-4 py-2 rounded-lg text-sm font-medium transition-all', tab === t.key ? 'bg-[#8B2121] !text-[#FAF6EE] text-[#3A2A1E] shadow-lg' : 'text-[#8A5E35] hover:text-[#3A2A1E]']">
        {{ t.label }}
      </button>
    </div>

    <!-- Revenue Tab -->
    <div v-if="tab === 'revenue'" class="space-y-4">
      <!-- Backend OrderMetrics: totalOrders, pendingOrders, paidOrders, cancelledOrders (no revenue field!) -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="glass-card rounded-2xl p-4">
          <p class="text-xs text-[#A97C55]">Total Pesanan</p>
          <p class="text-xl font-bold text-[#8B2121] mt-1">{{ loading ? '...' : (report?.orderMetrics?.totalOrders || 0).toLocaleString() }}</p>
        </div>
        <div class="glass-card rounded-2xl p-4">
          <p class="text-xs text-[#A97C55]">Pesanan Pending</p>
          <p class="text-xl font-bold text-amber-400 mt-1">{{ loading ? '...' : (report?.orderMetrics?.pendingOrders || 0).toLocaleString() }}</p>
        </div>
        <div class="glass-card rounded-2xl p-4">
          <p class="text-xs text-[#A97C55]">Pesanan Dibayar</p>
          <p class="text-xl font-bold text-emerald-400 mt-1">{{ loading ? '...' : (report?.orderMetrics?.paidOrders || 0).toLocaleString() }}</p>
        </div>
        <div class="glass-card rounded-2xl p-4">
          <p class="text-xs text-[#A97C55]">Pesanan Dibatalkan</p>
          <p class="text-xl font-bold text-red-400 mt-1">{{ loading ? '...' : (report?.orderMetrics?.cancelledOrders || 0).toLocaleString() }}</p>
        </div>
      </div>
      <div class="glass-card rounded-2xl p-5">
        <h3 class="text-sm font-semibold text-[#3A2A1E] mb-4">Pendapatan Bulanan (Rp)</h3>
        <div class="h-72">
          <!-- Backend field: revenue (bukan totalRevenue) -->
          <Bar v-if="!loading && report?.monthlyRevenue?.length" :data="barData()" :options="barOptions" />
          <div v-else class="h-full flex items-center justify-center text-[#C4A87A]">{{ loading ? 'Memuat...' : 'Tidak ada data' }}</div>
        </div>
      </div>
    </div>

    <!-- Conversion Tab -->
    <div v-if="tab === 'conversion'" class="space-y-4">
      <!-- Backend fields: totalViews, totalPurchases, conversionRate (not visitCount etc) -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="glass-card rounded-2xl p-4">
          <p class="text-xs text-[#A97C55]">Total Views</p>
          <p class="text-xl font-bold text-[#8B2121] mt-1">{{ loading ? '...' : (report?.conversionMetrics?.totalViews || 0).toLocaleString() }}</p>
        </div>
        <div class="glass-card rounded-2xl p-4">
          <p class="text-xs text-[#A97C55]">Total Pembelian</p>
          <p class="text-xl font-bold text-emerald-400 mt-1">{{ loading ? '...' : (report?.conversionMetrics?.totalPurchases || 0).toLocaleString() }}</p>
        </div>
        <div class="glass-card rounded-2xl p-4">
          <p class="text-xs text-[#A97C55]">Conversion Rate</p>
          <!-- conversionRate adalah fraction (e.g. 0.05 = 5%), kalikan 100 untuk tampilkan % -->
          <p class="text-xl font-bold text-amber-400 mt-1">{{ loading ? '...' : ((report?.conversionMetrics?.conversionRate || 0) * 100).toFixed(1) }}%</p>
        </div>
      </div>
      <div class="glass-card rounded-2xl p-5 max-w-sm mx-auto">
        <h3 class="text-sm font-semibold text-[#3A2A1E] mb-4 text-center">Views vs Pembelian</h3>
        <div class="h-60">
          <Doughnut v-if="!loading && report" :data="convData()" :options="doughnutOptions" />
        </div>
      </div>
    </div>

    <!-- Active Customers Tab -->
    <div v-if="tab === 'customers'">
      <!-- Backend ActiveCustomerResponse hanya punya satu field: activeCustomersLast30Days -->
      <div class="glass-card rounded-2xl p-8 text-center">
        <div class="w-20 h-20 rounded-full bg-[#8B2121]/20 flex items-center justify-center mx-auto mb-4">
          <svg class="w-10 h-10 text-[#8B2121]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
        </div>
        <p class="text-5xl font-extrabold text-[#3A2A1E] mb-2">
          {{ loading ? '...' : (report?.activeCustomers?.activeCustomersLast30Days || 0).toLocaleString() }}
        </p>
        <p class="text-[#8A5E35] text-lg">Pelanggan Aktif 30 Hari Terakhir</p>
        <p class="text-[#C4A87A] text-sm mt-2">Berdasarkan jumlah pelanggan yang melakukan transaksi</p>
      </div>
    </div>
  </div>
</template>
