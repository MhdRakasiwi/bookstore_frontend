<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { usersApi } from '@/api'
import { useNotification } from '@/composables/useNotification'
import type { AddressResponse, AddressRequest } from '@/types'

const { success, error } = useNotification()

const addresses = ref<AddressResponse[]>([])
const loading = ref(true)
const showModal = ref(false)
const editingId = ref<number | null>(null)
const saving = ref(false)

// AddressRequest fields: recipientName, phone, address (not street), city, province, postalCode, isDefault
const emptyForm = (): AddressRequest => ({
  recipientName: '', phone: '', address: '', city: '', province: '', postalCode: '', isDefault: false
})
const form = ref<AddressRequest>(emptyForm())

onMounted(fetchAddresses)

async function fetchAddresses() {
  loading.value = true
  try {
    const res = await usersApi.getAddresses()
    // ApiResponse<AddressResponse[]> → .data.data
    addresses.value = res.data.data || []
  } finally { loading.value = false }
}

function openAdd() {
  editingId.value = null
  form.value = emptyForm()
  showModal.value = true
}

function openEdit(addr: AddressResponse) {
  editingId.value = addr.id
  form.value = {
    recipientName: addr.recipientName,
    phone: addr.phone,
    address: addr.address,  // AddressResponse.address = alamat lengkap
    city: addr.city,
    province: addr.province,
    postalCode: addr.postalCode,
    isDefault: addr.isDefault,
  }
  showModal.value = true
}

async function saveAddress() {
  saving.value = true
  try {
    if (editingId.value) {
      // Backend: no update endpoint — delete + create as workaround
      await usersApi.deleteAddress(editingId.value)
      const res = await usersApi.createAddress(form.value)
      addresses.value = addresses.value.filter(a => a.id !== editingId.value)
      addresses.value.push(res.data.data)
      success('Alamat diperbarui')
    } else {
      const res = await usersApi.createAddress(form.value)
      // ApiResponse<AddressResponse> → .data.data
      addresses.value.push(res.data.data)
      success('Alamat ditambahkan')
    }
    showModal.value = false
  } catch { error('Gagal', 'Tidak dapat menyimpan alamat') }
  finally { saving.value = false }
}

async function deleteAddress(id: number) {
  if (!confirm('Hapus alamat ini?')) return
  try {
    await usersApi.deleteAddress(id)
    addresses.value = addresses.value.filter(a => a.id !== id)
    success('Alamat dihapus')
  } catch { error('Gagal', 'Tidak dapat menghapus alamat') }
}

async function setDefault(id: number) {
  try {
    await usersApi.setDefaultAddress(id)
    // Refresh list
    await fetchAddresses()
    success('Alamat default diperbarui')
  } catch { error('Gagal', 'Tidak dapat mengubah alamat default') }
}
</script>

<template>
  <div class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div class="flex items-center justify-between mb-8">
      <h1 class="text-2xl font-bold text-[#3A2A1E]">Alamat Pengiriman</h1>
      <button @click="openAdd" class="px-4 py-2 bg-[#8B2121] !text-[#FAF6EE] hover:bg-[#9E2B2B] text-[#3A2A1E] text-sm font-semibold rounded-xl transition-colors flex items-center gap-2">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>
        Tambah Alamat
      </button>
    </div>

    <div v-if="loading" class="space-y-4">
      <div v-for="i in 2" :key="i" class="h-32 bg-[#EDE2C8] rounded-2xl animate-pulse" />
    </div>

    <div v-else class="space-y-4">
      <div v-if="addresses.length === 0" class="text-center py-16 glass-card rounded-2xl">
        <p class="text-[#A97C55]">Belum ada alamat tersimpan</p>
        <button @click="openAdd" class="mt-4 px-6 py-2 bg-[#8B2121] !text-[#FAF6EE] hover:bg-[#9E2B2B] text-[#3A2A1E] text-sm rounded-xl transition-colors">
          Tambah Alamat Pertama
        </button>
      </div>

      <!-- AddressResponse fields: recipientName, phone, address (not street), city, province, postalCode, isDefault -->
      <div v-for="addr in addresses" :key="addr.id" class="glass-card rounded-2xl p-5">
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <div class="flex items-center gap-2 mb-1">
              <span class="font-semibold text-[#3A2A1E]">{{ addr.recipientName }}</span>
              <span v-if="addr.isDefault" class="px-2 py-0.5 bg-emerald-600/20 text-emerald-400 text-xs rounded-full">Default</span>
            </div>
            <p class="text-[#8A5E35] text-sm">{{ addr.phone }}</p>
            <p class="text-[#8A5E35] text-sm mt-1">{{ addr.address }}</p>
            <p class="text-[#A97C55] text-xs mt-0.5">{{ addr.city }}, {{ addr.province }} {{ addr.postalCode }}</p>
          </div>
          <div class="flex flex-col gap-2 ml-4">
            <button @click="openEdit(addr)" class="p-2 text-[#A97C55] hover:text-[#8B2121] transition-colors">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
            </button>
            <button @click="deleteAddress(addr.id)" class="p-2 text-[#A97C55] hover:text-red-400 transition-colors">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
          </div>
        </div>
        <div v-if="!addr.isDefault" class="mt-3">
          <button @click="setDefault(addr.id)" class="text-xs text-[#A97C55] hover:text-[#8B2121] transition-colors">
            Jadikan Alamat Default
          </button>
        </div>
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <div class="bg-[#FAF6EE] border border-[#DDD0B8] rounded-2xl w-full max-w-lg p-6 shadow-2xl">
          <h2 class="font-bold text-[#3A2A1E] text-lg mb-5">{{ editingId ? 'Edit Alamat' : 'Tambah Alamat Baru' }}</h2>
          <div class="space-y-3">
            <div>
              <label class="text-sm text-[#8A5E35] mb-1 block">Nama Penerima *</label>
              <input v-model="form.recipientName" placeholder="Nama penerima" class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] transition-colors" />
            </div>
            <div>
              <label class="text-sm text-[#8A5E35] mb-1 block">No. Telepon</label>
              <input v-model="form.phone" placeholder="08xxxxxxxxxx" class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] transition-colors" />
            </div>
            <div>
              <label class="text-sm text-[#8A5E35] mb-1 block">Alamat Lengkap *</label>
              <textarea v-model="form.address" rows="2" placeholder="Jl. Contoh No. 123, RT/RW..."
                class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] resize-none transition-colors" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="text-sm text-[#8A5E35] mb-1 block">Kota</label>
                <input v-model="form.city" placeholder="Jakarta" class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] transition-colors" />
              </div>
              <div>
                <label class="text-sm text-[#8A5E35] mb-1 block">Provinsi</label>
                <input v-model="form.province" placeholder="DKI Jakarta" class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] transition-colors" />
              </div>
            </div>
            <div>
              <label class="text-sm text-[#8A5E35] mb-1 block">Kode Pos</label>
              <input v-model="form.postalCode" placeholder="12345" class="w-full bg-[#EDE2C8] border border-[#E0D0AC] rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] focus:outline-none focus:border-[#8B2121] transition-colors" />
            </div>
            <label class="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" v-model="form.isDefault" class="accent-indigo-500" />
              <span class="text-sm text-[#8A5E35]">Jadikan alamat default</span>
            </label>
          </div>
          <div class="flex gap-3 mt-6">
            <button @click="showModal = false" class="flex-1 py-2.5 border border-[#E0D0AC] text-[#8A5E35] hover:text-[#3A2A1E] rounded-xl transition-colors text-sm">Batal</button>
            <button @click="saveAddress" :disabled="saving" class="flex-1 py-2.5 bg-[#8B2121] !text-[#FAF6EE] hover:bg-[#9E2B2B] disabled:opacity-60 text-[#3A2A1E] font-semibold rounded-xl transition-colors text-sm">
              {{ saving ? 'Menyimpan...' : 'Simpan' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
