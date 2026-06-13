<script setup lang="ts">
import { useCartStore } from '@/stores/cart'
import { formatCurrency } from '@/utils/formatters'
import { useRouter } from 'vue-router'

const cartStore = useCartStore()
const router = useRouter()

async function updateQuantity(cartItemId: number, qty: number) {
  if (qty < 1) return
  await cartStore.updateQuantity(cartItemId, qty)
}

async function removeItem(cartItemId: number) {
  await cartStore.removeItem(cartItemId)
}

function proceedToCheckout() {
  if (cartStore.items.length === 0) return
  router.push('/checkout')
}
</script>

<template>
  <div class="bg-gray-50 min-h-screen py-10">
    <div class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
      
      <h1 class="text-2xl font-bold text-gray-900 mb-8">Keranjang Belanja</h1>

      <div v-if="cartStore.loading" class="flex justify-center py-20">
        <svg class="w-8 h-8 text-[#0056A3] animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
      </div>

      <div v-else-if="cartStore.items.length > 0" class="flex flex-col lg:flex-row gap-8">
        
        <!-- Cart Items -->
        <div class="flex-1">
          <div class="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div class="hidden md:grid grid-cols-12 gap-4 p-4 bg-gray-50 border-b border-gray-200 text-sm font-bold text-gray-700">
              <div class="col-span-6">Produk</div>
              <div class="col-span-3 text-center">Jumlah</div>
              <div class="col-span-3 text-right">Total Harga</div>
            </div>
            
            <ul class="divide-y divide-gray-200">
              <li v-for="item in cartStore.items" :key="item.id" class="p-4 flex flex-col md:grid md:grid-cols-12 md:items-center gap-4 hover:bg-gray-50 transition-colors">
                
                <!-- Product Info -->
                <div class="col-span-6 flex gap-4">
                  <div class="w-20 h-28 bg-gray-100 rounded border border-gray-200 shrink-0 overflow-hidden">
                    <img v-if="item.bookCover" :src="item.bookCover" class="w-full h-full object-cover" />
                  </div>
                  <div class="flex flex-col">
                    <h3 class="font-bold text-sm text-gray-900 mb-1 line-clamp-2">{{ item.bookTitle }}</h3>
                    <p class="text-sm font-bold text-gray-900 mt-auto">{{ formatCurrency(item.unitPrice) }}</p>
                  </div>
                </div>

                <!-- Quantity -->
                <div class="col-span-3 flex md:justify-center items-center gap-4">
                  <div class="flex items-center border border-gray-300 rounded-md bg-white w-28">
                    <button @click="updateQuantity(item.id, item.quantity - 1)" :disabled="item.quantity <= 1" class="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-[#0056A3] disabled:opacity-50 transition-colors">
                      -
                    </button>
                    <input type="text" :value="item.quantity" readonly class="w-10 text-center text-sm font-bold text-gray-900 bg-transparent border-none focus:ring-0 p-0" />
                    <button @click="updateQuantity(item.id, item.quantity + 1)" class="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-[#0056A3] disabled:opacity-50 transition-colors">
                      +
                    </button>
                  </div>
                  <!-- Mobile Delete -->
                  <button @click="removeItem(item.id)" class="md:hidden text-gray-400 hover:text-red-500">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>

                <!-- Subtotal & Actions -->
                <div class="col-span-3 flex items-center justify-between md:justify-end gap-4">
                  <span class="md:hidden text-sm font-medium text-gray-500">Total:</span>
                  <span class="font-bold text-base text-gray-900">{{ formatCurrency(item.subTotal) }}</span>
                  <!-- Desktop Delete -->
                  <button @click="removeItem(item.id)" class="hidden md:block text-gray-400 hover:text-red-500 ml-4" title="Hapus">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
                
              </li>
            </ul>
          </div>
        </div>

        <!-- Order Summary -->
        <div class="w-full lg:w-80 shrink-0">
          <div class="bg-white rounded-lg border border-gray-200 p-6 sticky top-24">
            <h2 class="font-bold text-lg text-gray-900 mb-4">Ringkasan Belanja</h2>
            
            <div class="space-y-3 mb-6">
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">Total Harga ({{ cartStore.itemCount }} Barang)</span>
                <span class="font-medium text-gray-900">{{ formatCurrency(cartStore.totalAmount) }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">Diskon</span>
                <span class="font-medium text-green-600">-Rp0</span>
              </div>
            </div>
            
            <hr class="border-gray-200 mb-4" />
            
            <div class="flex justify-between items-center mb-6">
              <span class="font-bold text-gray-900">Total Tagihan</span>
              <span class="font-bold text-xl text-[#0056A3]">{{ formatCurrency(cartStore.totalAmount) }}</span>
            </div>
            
            <button @click="proceedToCheckout" class="w-full btn btn-primary !py-3 !text-sm">
              Beli ({{ cartStore.itemCount }})
            </button>
            <p class="text-xs text-center text-gray-500 mt-4">Pajak dan ongkos kirim dihitung saat checkout.</p>
          </div>
        </div>
        
      </div>

      <!-- Empty Cart -->
      <div v-else class="text-center py-24 bg-white rounded-lg border border-gray-200">
        <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg class="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
        </div>
        <h3 class="text-xl font-bold text-gray-900 mb-2">Keranjang belanja kosong</h3>
        <p class="text-gray-500 mb-8 max-w-sm mx-auto text-sm">Yuk, temukan buku-buku menarik dan tambahkan ke keranjangmu sekarang!</p>
        <RouterLink to="/books" class="btn btn-primary !px-8 !py-3">Mulai Belanja</RouterLink>
      </div>

    </div>
  </div>
</template>
