// ============================================================
// RESPONSE WRAPPER — semua endpoint (kecuali auth) pakai ini
// ============================================================
export interface ApiResponse<T> {
  timestamp: string
  success: boolean
  message: string
  data: T
  errors: string[] | null
}

// PageResponse — ada di dalam ApiResponse.data
// ⚠️ Spring Boot Page returns "content" not "data"
export interface PageResponse<T> {
  content: T[]        // ⚠️ bukan data — Spring Boot standard
  page: number        // 0-indexed
  size: number
  totalElements: number
  totalPages: number
}

// ============================================================
// AUTH — /auth/login & /auth/register TIDAK pakai ApiResponse
// ============================================================
export interface LoginRequest {
  email: string
  password: string
}

// ⚠️ Backend juga menerima fullName, phone, profilePicture
export interface RegisterRequest {
  name: string
  fullName?: string
  email: string
  password: string
  phone?: string
  profilePicture?: string
}

export interface AuthResponse {
  token: string
  user: UserResponse
}

// ============================================================
// USER
// Backend UserResponse: id, name, fullName, email, role
// ============================================================
export interface UserResponse {
  id: number
  email: string
  name: string
  fullName?: string
  role: string
  profilePicture?: string
}

// ============================================================
// ADDRESS
// AddressResponse.address = alamat lengkap (bukan street)
// ============================================================
export interface AddressResponse {
  id: number
  userId: string
  userFullName: string
  recipientName: string
  phone: string
  address: string      // alamat lengkap
  city: string
  province: string
  postalCode: string
  isDefault: boolean
}

export interface AddressRequest {
  recipientName: string
  phone?: string
  address: string
  city?: string
  province?: string
  postalCode?: string
  isDefault?: boolean
}

// ============================================================
// CATEGORY
// ============================================================
export interface CategoryResponse {
  id: number
  name: string
  description: string
}

export interface CategoryRequest {
  name: string
  description?: string
}

// ============================================================
// AUTHOR
// ============================================================
export interface AuthorResponse {
  id: number
  name: string
  bio: string
}

export interface AuthorRequest {
  name: string
  bio?: string
}

// ============================================================
// BOOK
// ⚠️ authorName & categoryName adalah FLAT STRING, bukan nested object
// ⚠️ coverImage (bukan coverImageUrl)
// ============================================================
export interface BookResponse {
  id: number
  title: string
  description: string
  price: number
  stock: number
  tags: string
  language: string
  publisher: string
  isbn: string
  publicationYear: number
  coverImage: string       // ⚠️ bukan coverImageUrl
  authorName: string       // ⚠️ flat string, bukan author.name
  categoryName: string     // ⚠️ flat string, bukan category.name
}

export interface BookRequest {
  title: string
  description?: string
  price: number
  stock: number
  isbn?: string
  language?: string
  publisher?: string
  publicationYear?: number
  tags?: string
  coverImage?: string      // ⚠️ bukan coverImageUrl
  authorId: number
  categoryId: number
}

export interface BookQueryParams {
  keyword?: string          // ⚠️ bukan "search"
  minPrice?: number
  maxPrice?: number
  authorId?: number
  categoryId?: number
  publisher?: string
  language?: string
  isbn?: string
  page?: number
  size?: number
  sort?: string
}

// ============================================================
// REVIEW
// ⚠️ POST review wajib kirim userId dan bookId
// ⚠️ Tidak ada userName → pakai userFullName
// ⚠️ createdAt ada di backend
// ============================================================
export interface ReviewResponse {
  id: number
  userId: number
  userFullName: string     // ⚠️ bukan userName
  bookId: number
  bookTitle: string
  rating: number
  comment: string
  createdAt?: string       // tersedia di backend
}

export interface ReviewRequest {
  userId: number           // ⚠️ wajib diisi
  bookId: number           // ⚠️ wajib diisi
  rating: number
  comment?: string
}

// ============================================================
// CART
// ⚠️ CartResponse = SATU item (flat), bukan { items: [] }
// ⚠️ Base URL adalah /carts (bukan /cart)
// ============================================================
export interface CartResponse {
  id: number
  userId: number
  userFullName: string
  bookId: number
  bookTitle: string
  bookCover: string        // URL gambar
  unitPrice: number
  quantity: number
  subTotal: number
}

export interface CartRequest {
  bookId: number
  quantity: number
}

// ============================================================
// WISHLIST
// ⚠️ Base URL adalah /wishlists (bukan /wishlist)
// ⚠️ DELETE menggunakan wishlist item ID, bukan bookId
// ============================================================
export interface WishlistResponse {
  id: number
  userId: number
  userFullName: string
  bookId: number
  bookTitle: string
  bookCover: string
  bookPrice: number
}

export interface WishlistRequest {
  bookId: number
}

// ============================================================
// ORDER
// ⚠️ Gunakan orderedAt (bukan orderDate)
// ⚠️ Hanya ada addressId, bukan address object
// ⚠️ COMPLETED adalah status valid
// ============================================================
export type OrderStatus = 'PENDING' | 'PAID' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'COMPLETED' | 'CANCELLED'

export interface OrderResponse {
  id: number
  userId: number
  userFullName: string
  status: OrderStatus
  totalAmount: number
  orderedAt: string        // ⚠️ bukan orderDate
  addressId: number        // ⚠️ hanya ID, bukan address object
  titleSummary: string
}

export interface CheckoutRequest {
  addressId: number
  paymentMethod?: string
  voucherCode?: string
}

// CheckoutResponse — dari POST /orders/checkout
export interface CheckoutResponse {
  order: OrderResponse
  payment: PaymentResponse
  snapToken: string | null
}

// ============================================================
// PAYMENT
// ⚠️ Base URL: /orders/{orderId}/payment
// ============================================================
export interface PaymentResponse {
  id: number
  orderId: number
  paymentMethod: string
  status: string
  amount: number
  paidAt: string | null
  transactionId: string
  paymentUrl: string | null
}

export interface MidtransTransactionResponse {
  payment: PaymentResponse
  snapToken: string
  redirectUrl: string
}

// ============================================================
// UPLOAD
// ⚠️ Base URL: /upload
// ⚠️ Response field: url (confirmed from spec)
// ============================================================
export interface UploadResponse {
  url: string              // ⚠️ field dari backend
}

// ============================================================
// REPORTS — Field names exactly match backend DTOs
// ============================================================

// MonthlyRevenueResponse — backend: month (String), revenue (BigDecimal)
export interface MonthlyRevenueResponse {
  month: string
  revenue: number          // ⚠️ bukan totalRevenue; tidak ada totalOrders
}

// OrderMetricsResponse — backend: totalOrders, pendingOrders, paidOrders, cancelledOrders
export interface OrderMetricsResponse {
  totalOrders: number
  pendingOrders: number
  paidOrders: number
  cancelledOrders: number
}

// ConversionMetricsResponse — backend: totalViews, totalPurchases, conversionRate
export interface ConversionMetricsResponse {
  totalViews: number        // ⚠️ bukan visitCount
  totalPurchases: number    // ⚠️ bukan purchaseCount
  conversionRate: number    // decimal fraction, e.g. 0.05 = 5%
}

// ActiveCustomerResponse — backend hanya punya satu field
export interface ActiveCustomerResponse {
  activeCustomersLast30Days: number
}

export interface AggregateReportResponse {
  monthlyRevenue: MonthlyRevenueResponse[]
  orderMetrics: OrderMetricsResponse
  conversionMetrics: ConversionMetricsResponse
  activeCustomers: ActiveCustomerResponse
}

// ReportResponse alias for components
export type ReportResponse = AggregateReportResponse
