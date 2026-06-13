<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { ordersApi, usersApi } from '@/api'
import { formatCurrency } from '@/utils/formatters'
import { useNotification } from '@/composables/useNotification'
import type { AddressResponse } from '@/types'

const router = useRouter()
const cartStore = useCartStore()
const { success, error } = useNotification()

const loading = ref(false)
const loadingAddresses = ref(true)
const savedAddresses = ref<AddressResponse[]>([])
const selectedAddressId = ref<number | null>(null)
const showNewAddressForm = ref(false)

const newAddress = ref({
  recipientName: '',
  phone: '',
  address: '',
  city: '',
  province: '',
  postalCode: '',
})

const shippingCost = ref(15000)
const totalAmount = computed(() => cartStore.totalAmount + shippingCost.value)

onMounted(async () => {
  try {
    const res = await usersApi.getAddresses()
    savedAddresses.value = res.data.data || []
    // Auto-select default address
    const defaultAddr = savedAddresses.value.find(a => a.isDefault)
    if (defaultAddr) selectedAddressId.value = defaultAddr.id
    else if (savedAddresses.value.length > 0) selectedAddressId.value = savedAddresses.value[0].id
    // If no saved addresses, show the new address form
    if (savedAddresses.value.length === 0) showNewAddressForm.value = true
  } catch {
    showNewAddressForm.value = true
  } finally {
    loadingAddresses.value = false
  }
})

async function placeOrder() {
  let addressId: number

  if (showNewAddressForm.value) {
    // Validate new address form
    if (!newAddress.value.recipientName || !newAddress.value.phone || !newAddress.value.address || !newAddress.value.city || !newAddress.value.postalCode) {
      error('Validasi', 'Mohon lengkapi semua data alamat pengiriman.')
      return
    }
    loading.value = true
    try {
      const addressRes = await usersApi.createAddress({
        recipientName: newAddress.value.recipientName,
        phone: newAddress.value.phone,
        address: newAddress.value.address,
        city: newAddress.value.city,
        province: newAddress.value.province,
        postalCode: newAddress.value.postalCode,
        isDefault: savedAddresses.value.length === 0,
      })
      addressId = addressRes.data.data.id
    } catch (err: any) {
      error('Gagal', 'Tidak dapat menyimpan alamat.')
      loading.value = false
      return
    }
  } else {
    if (!selectedAddressId.value) {
      error('Validasi', 'Mohon pilih alamat pengiriman.')
      return
    }
    addressId = selectedAddressId.value
    loading.value = true
  }

  try {
    const res = await ordersApi.checkout({
      addressId,
      paymentMethod: 'MIDTRANS',
    })

    await cartStore.fetchCart()

    if (res.data.data?.snapToken) {
      // @ts-ignore
      if (window.snap) {
        // @ts-ignore
        window.snap.pay(res.data.data.snapToken, {
          onSuccess: function () {
            success('Pembayaran Berhasil', 'Pesanan Anda sedang diproses.')
            router.push('/orders')
          },
          onPending: function () {
            success('Menunggu Pembayaran', 'Silakan selesaikan pembayaran Anda.')
            router.push('/orders')
          },
          onError: function () {
            error('Pembayaran Gagal', 'Terjadi kesalahan saat memproses pembayaran.')
            router.push('/orders')
          },
          onClose: function () {
            router.push('/orders')
          }
        })
      } else {
        error('Sistem Pembayaran', 'Midtrans Snap tidak dimuat.')
        router.push('/orders')
      }
    } else {
      success('Pesanan Dibuat', 'Pesanan Anda berhasil dibuat.')
      router.push('/orders')
    }
  } catch (err: any) {
    error('Gagal', err.response?.data?.message || 'Gagal membuat pesanan.')
  } finally {
    loading.value = false
  }
}

// Redirect if cart empty
if (cartStore.items.length === 0) {
  router.replace('/cart')
}
</script>

<template>
  <div class="bg-gray-50 min-h-screen py-10">
    <div class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
      
      <div class="flex items-center gap-4 mb-8">
        <button @click="router.back()" class="w-10 h-10 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-500 hover:text-gray-900 transition-colors">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </button>
        <h1 class="text-2xl font-bold text-gray-900">Checkout</h1>
      </div>

      <div class="flex flex-col lg:flex-row gap-8">
        
        <!-- Formulir Pengiriman -->
        <div class="flex-1">

          <!-- Section 1: Alamat Pengiriman -->
          <div class="bg-white rounded-lg border border-gray-200 p-6 sm:p-8 mb-6">
            <h2 class="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
              <span class="w-6 h-6 rounded-full bg-gray-100 text-gray-600 text-xs flex items-center justify-center font-bold">1</span>
              Alamat Pengiriman
            </h2>

            <!-- Loading addresses -->
            <div v-if="loadingAddresses" class="space-y-3">
              <div v-for="i in 2" :key="i" class="h-20 bg-gray-100 rounded-lg animate-pulse" />
            </div>

            <template v-else>
              <!-- Saved addresses -->
              <div v-if="savedAddresses.length > 0 && !showNewAddressForm" class="space-y-3 mb-5">
                <label v-for="addr in savedAddresses" :key="addr.id"
                  class="flex items-start gap-4 p-4 border rounded-lg cursor-pointer transition-colors"
                  :class="selectedAddressId === addr.id ? 'border-[#0056A3] bg-blue-50' : 'border-gray-200 hover:border-gray-300'">
                  <input type="radio" :value="addr.id" v-model="selectedAddressId" class="mt-1 w-4 h-4 text-[#0056A3] border-gray-300 focus:ring-[#0056A3]" />
                  <div class="flex-1">
                    <div class="flex items-center gap-2">
                      <p class="font-bold text-sm text-gray-900">{{ addr.recipientName }}</p>
                      <span v-if="addr.isDefault" class="px-2 py-0.5 bg-blue-100 text-[#0056A3] text-[10px] font-bold rounded-full">Default</span>
                    </div>
                    <p class="text-gray-500 text-xs mt-1">{{ addr.phone }}</p>
                    <p class="text-gray-700 text-sm mt-1">{{ addr.address }}, {{ addr.city }}, {{ addr.province }} {{ addr.postalCode }}</p>
                  </div>
                </label>

                <button @click="showNewAddressForm = true"
                  class="w-full py-3 border-2 border-dashed border-gray-300 hover:border-[#0056A3] text-gray-500 hover:text-[#0056A3] rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>
                  Gunakan Alamat Baru
                </button>
              </div>

              <!-- New address form -->
              <div v-if="showNewAddressForm" class="space-y-4">
                <div v-if="savedAddresses.length > 0" class="flex items-center justify-between mb-2">
                  <p class="text-sm font-bold text-gray-700">Masukkan Alamat Baru</p>
                  <button @click="showNewAddressForm = false" class="text-xs text-[#0056A3] hover:underline">← Pilih alamat tersimpan</button>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Nama Penerima</label>
                    <input v-model="newAddress.recipientName" type="text" class="input w-full" placeholder="Nama lengkap penerima" />
                  </div>
                  <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Nomor Handphone</label>
                    <input v-model="newAddress.phone" type="tel" class="input w-full" placeholder="08123456789" />
                  </div>
                  <div class="col-span-1 md:col-span-2">
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Alamat Lengkap</label>
                    <textarea v-model="newAddress.address" rows="3" class="input w-full" placeholder="Nama Jalan, Gedung, No. Rumah"></textarea>
                  </div>
                  <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Kota / Kabupaten</label>
                    <input v-model="newAddress.city" type="text" class="input w-full" placeholder="Kota" />
                  </div>
                  <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Provinsi</label>
                    <input v-model="newAddress.province" type="text" class="input w-full" placeholder="Provinsi" />
                  </div>
                  <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Kode Pos</label>
                    <input v-model="newAddress.postalCode" type="text" class="input w-full" placeholder="12345" />
                  </div>
                </div>
              </div>
            </template>
          </div>

          <!-- Section 2: Detail Pesanan -->
          <div class="bg-white rounded-lg border border-gray-200 p-6 sm:p-8">
            <h2 class="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
              <span class="w-6 h-6 rounded-full bg-gray-100 text-gray-600 text-xs flex items-center justify-center font-bold">2</span>
              Detail Pesanan
            </h2>
            
            <ul class="divide-y divide-gray-100">
              <li v-for="item in cartStore.items" :key="item.id" class="py-4 flex gap-4">
                <div class="w-16 h-20 bg-gray-100 rounded border border-gray-200 shrink-0 overflow-hidden">
                  <img v-if="item.bookCover" :src="item.bookCover" class="w-full h-full object-cover" />
                </div>
                <div class="flex flex-col flex-1">
                  <h3 class="font-bold text-sm text-gray-900 mb-1 line-clamp-2">{{ item.bookTitle }}</h3>
                  <div class="mt-auto flex justify-between items-end">
                    <span class="text-xs text-gray-500">{{ item.quantity }} x {{ formatCurrency(item.unitPrice) }}</span>
                    <span class="font-bold text-sm text-gray-900">{{ formatCurrency(item.subTotal) }}</span>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <!-- Ringkasan Order -->
        <div class="w-full lg:w-96 shrink-0">
          <div class="bg-white rounded-lg border border-gray-200 p-6 sticky top-24">
            <h2 class="font-bold text-lg text-gray-900 mb-4">Ringkasan Belanja</h2>
            
            <div class="space-y-3 mb-6">
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">Total Harga ({{ cartStore.itemCount }} Barang)</span>
                <span class="font-medium text-gray-900">{{ formatCurrency(cartStore.totalAmount) }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">Ongkos Kirim</span>
                <span class="font-medium text-gray-900">{{ formatCurrency(shippingCost) }}</span>
              </div>
            </div>
            
            <hr class="border-gray-200 mb-4" />
            
            <div class="flex justify-between items-center mb-6">
              <span class="font-bold text-gray-900">Total Tagihan</span>
              <span class="font-bold text-xl text-[#0056A3]">{{ formatCurrency(totalAmount) }}</span>
            </div>
            
            <button @click="placeOrder" :disabled="loading || loadingAddresses" class="w-full btn btn-primary !py-3 !text-sm flex items-center justify-center gap-2">
              <svg v-if="loading" class="w-5 h-5 animate-spin text-white" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              <span>{{ loading ? 'Memproses...' : 'Bayar Sekarang' }}</span>
            </button>
            <p class="text-xs text-center text-gray-500 mt-4">
              Dengan melanjutkan, Anda menyetujui Syarat &amp; Ketentuan yang berlaku.
            </p>
          </div>
        </div>

      </div>

    </div>
  </div>
</template>
