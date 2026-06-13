<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ordersApi, paymentsApi, usersApi } from '@/api'
import { useNotification } from '@/composables/useNotification'
import { useMidtrans } from '@/composables/useMidtrans'
import { formatCurrency, formatDate, getStatusLabel, getStatusColor } from '@/utils/formatters'
import type { OrderResponse, AddressResponse, PaymentResponse } from '@/types'

const route = useRoute()
const router = useRouter()
const { success, error } = useNotification()
const { pay } = useMidtrans()

const orderId = Number(route.params.id)
const order = ref<OrderResponse | null>(null)
const address = ref<AddressResponse | null>(null)
const payment = ref<PaymentResponse | null>(null)
const loading = ref(true)
const retrying = ref(false)

const loadOrderData = async () => {
  try {
    const res = await ordersApi.getById(orderId)
    order.value = res.data.data

    // If order is PENDING, try to aggressively sync status from Midtrans
    if (order.value.status === 'PENDING') {
      try {
        await paymentsApi.getMidtransStatus(orderId)
        // Re-fetch order if status might have changed
        const refreshed = await ordersApi.getById(orderId)
        order.value = refreshed.data.data
      } catch (e) {
        console.warn('Could not sync Midtrans status', e)
      }
    }

    if (order.value?.addressId) {
      const addrRes = await usersApi.getAddresses()
      const all = addrRes.data.data || []
      address.value = all.find(a => a.id === order.value!.addressId) || null
    }

    try {
      const payRes = await paymentsApi.getByOrderId(orderId)
      payment.value = payRes.data.data
    } catch {}

  } catch {
    error('Gagal', 'Pesanan tidak ditemukan')
    router.push('/orders')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadOrderData()
})

async function repeatOrder() {
  try {
    await ordersApi.repeatOrder(orderId)
    success('Item pesanan disalin ke keranjang!')
    router.push('/cart')
  } catch { error('Gagal', 'Tidak dapat menyalin pesanan') }
}

async function retryPayment() {
  retrying.value = true
  try {
    const res = await paymentsApi.createMidtransTransaction(orderId)
    // ApiResponse<MidtransTransactionResponse> → .data.data
    const txn = res.data.data
    if (txn.snapToken) {
      const midtransResult = await pay(txn.snapToken)
      if (midtransResult.status === 'success') {
        success('Pembayaran berhasil!')
        await loadOrderData()
      } else if (midtransResult.status === 'pending') {
        success('Pembayaran pending')
        await loadOrderData()
      } else if (midtransResult.status === 'error') {
        error('Pembayaran gagal')
      } else if (midtransResult.status === 'close') {
        await loadOrderData()
      }
    } else if (txn.redirectUrl) {
      window.location.href = txn.redirectUrl
    } else {
      error('Gagal', 'Token pembayaran tidak ditemukan')
    }
  } catch { error('Gagal', 'Tidak dapat membuat transaksi') }
  finally { retrying.value = false }
}

async function downloadInvoice() {
  try {
    const response = await ordersApi.downloadInvoice(orderId)
    const url = window.URL.createObjectURL(new Blob([response.data as any], { type: 'application/pdf' }))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `invoice-${orderId}.pdf`)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  } catch (err) {
    error('Gagal', 'Tidak dapat mengunduh invoice')
  }
}
</script>

<template>
  <div class="bg-gray-50 min-h-screen py-10">
    <div class="max-w-[800px] mx-auto px-4 sm:px-6 lg:px-8">
      
      <div class="flex items-center gap-4 mb-8">
        <button @click="router.back()" class="w-10 h-10 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-500 hover:text-gray-900 transition-colors">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </button>
        <h1 class="text-2xl font-bold text-gray-900">Detail Pesanan</h1>
      </div>

      <div v-if="loading" class="space-y-4 animate-pulse">
        <div class="h-32 bg-gray-200 rounded-lg" />
        <div class="h-48 bg-gray-200 rounded-lg" />
      </div>

      <div v-else-if="order" class="space-y-6">
        <!-- Order Info -->
        <div class="bg-white border border-gray-200 rounded-lg p-6">
          <div class="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
            <h2 class="font-bold text-gray-900 text-lg">Informasi Pesanan</h2>
            <span :class="['px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider', getStatusColor(order.status)]">
              {{ getStatusLabel(order.status) }}
            </span>
          </div>
          <div class="grid grid-cols-2 gap-6 text-sm">
            <div>
              <p class="text-gray-500 mb-1">Tanggal Pesanan</p>
              <p class="text-gray-900 font-bold">{{ formatDate(order.orderedAt) }}</p>
            </div>
            <div>
              <p class="text-gray-500 mb-1">Total Tagihan</p>
              <p class="text-[#0056A3] font-bold text-lg">{{ formatCurrency(order.totalAmount) }}</p>
            </div>
          </div>
        </div>

        <!-- Shipping Address -->
        <div v-if="address" class="bg-white border border-gray-200 rounded-lg p-6">
          <h3 class="font-bold text-gray-900 mb-4 pb-3 border-b border-gray-100 flex items-center gap-2">
            <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            Alamat Pengiriman
          </h3>
          <p class="text-gray-900 font-bold mb-1">{{ address.recipientName }}</p>
          <p class="text-gray-600 text-sm mb-2">{{ address.phone }}</p>
          <p class="text-gray-600 text-sm leading-relaxed">{{ address.address }}<br>{{ address.city }}, {{ address.province }} {{ address.postalCode }}</p>
        </div>

        <!-- Payment Info -->
        <div v-if="payment" class="bg-white border border-gray-200 rounded-lg p-6">
          <h3 class="font-bold text-gray-900 mb-4 pb-3 border-b border-gray-100 flex items-center gap-2">
            <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
            Informasi Pembayaran
          </h3>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-6 text-sm">
            <div>
              <p class="text-gray-500 mb-1">Metode Pembayaran</p>
              <p class="text-gray-900 font-bold">{{ payment.paymentMethod === 'BANK_TRANSFER' ? 'Midtrans' : payment.paymentMethod }}</p>
            </div>
            <div>
              <p class="text-gray-500 mb-1">Status Pembayaran</p>
              <p class="text-gray-900 font-bold">{{ payment.status }}</p>
            </div>
            <div v-if="payment.transactionId" class="col-span-2 sm:col-span-1">
              <p class="text-gray-500 mb-1">ID Transaksi</p>
              <p class="text-gray-900 font-medium text-xs break-all">{{ payment.transactionId }}</p>
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex flex-col sm:flex-row gap-4 pt-4">
          <button v-if="order.status === 'PENDING'" @click="retryPayment" :disabled="retrying"
            class="flex-1 btn btn-primary flex items-center justify-center gap-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
            {{ retrying ? 'Memproses...' : 'Selesaikan Pembayaran' }}
          </button>

          <button v-if="order.status === 'PAID' || order.status === 'DELIVERED'" @click="downloadInvoice"
            class="flex-1 btn btn-outline flex items-center justify-center gap-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            Unduh Invoice
          </button>

          <button @click="repeatOrder"
            class="flex-1 btn btn-outline flex items-center justify-center gap-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            Beli Lagi
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
