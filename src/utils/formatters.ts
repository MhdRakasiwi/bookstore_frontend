/**
 * Format angka ke format mata uang Rupiah
 * Contoh: 150000 → "Rp 150.000"
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/**
 * Format tanggal ISO ke format Indonesia
 * Contoh: "2026-04-30T12:00:00" → "30 April 2026"
 */
export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/**
 * Format tanggal + waktu
 */
export function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/**
 * Mendapatkan konfigurasi warna & label untuk status pesanan
 */
export function getOrderStatusConfig(status: string): { label: string; color: string; bg: string } {
  const map: Record<string, { label: string; color: string; bg: string }> = {
    PENDING: { label: 'Menunggu Pembayaran', color: 'text-amber-600', bg: 'bg-amber-50' },
    PAID: { label: 'Sudah Dibayar', color: 'text-emerald-600', bg: 'bg-emerald-50' },
    PROCESSING: { label: 'Diproses', color: 'text-blue-600', bg: 'bg-blue-50' },
    SHIPPED: { label: 'Dikirim', color: 'text-purple-600', bg: 'bg-purple-50' },
    DELIVERED: { label: 'Terkirim', color: 'text-teal-600', bg: 'bg-teal-50' },
    COMPLETED: { label: 'Selesai', color: 'text-green-700', bg: 'bg-green-50' },
    CANCELLED: { label: 'Dibatalkan', color: 'text-red-600', bg: 'bg-red-50' },
    REFUNDED: { label: 'Dikembalikan', color: 'text-slate-500', bg: 'bg-slate-50' },
  }
  return map[status] ?? { label: status, color: 'text-slate-400', bg: 'bg-slate-400/10' }
}

export function getStatusLabel(status: string): string {
  return getOrderStatusConfig(status).label
}

export function getStatusColor(status: string): string {
  const config = getOrderStatusConfig(status)
  return `${config.color} ${config.bg}`
}

/**
 * Truncate text dengan ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

/**
 * Mendapatkan inisial dari nama untuk avatar placeholder
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}
