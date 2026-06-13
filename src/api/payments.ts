import api from './axios'
import type { ApiResponse, PaymentResponse, MidtransTransactionResponse } from '@/types'

// ⚠️ Base URL: /orders/{orderId}/payment
export const paymentsApi = {
  getByOrderId(orderId: number) {
    return api.get<ApiResponse<PaymentResponse>>(`/orders/${orderId}/payment`)
  },

  // Buat atau ambil transaksi Midtrans — mengembalikan snapToken untuk window.snap.pay()
  createMidtransTransaction(orderId: number) {
    return api.post<ApiResponse<MidtransTransactionResponse>>(`/orders/${orderId}/payment/midtrans/transaction`)
  },

  // Cek status transaksi Midtrans
  getMidtransStatus(orderId: number) {
    return api.get<ApiResponse<any>>(`/orders/${orderId}/payment/midtrans/status`)
  },
}
