import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

// Lazy-loaded views
const HomeView = () => import('@/views/HomeView.vue')
const BooksView = () => import('@/views/BooksView.vue')
const BookDetailView = () => import('@/views/BookDetailView.vue')
const CartView = () => import('@/views/CartView.vue')
const WishlistView = () => import('@/views/WishlistView.vue')
const CheckoutView = () => import('@/views/CheckoutView.vue')
const OrdersView = () => import('@/views/OrdersView.vue')
const OrderDetailView = () => import('@/views/OrderDetailView.vue')
const ProfileView = () => import('@/views/ProfileView.vue')
const AddressesView = () => import('@/views/AddressesView.vue')
const LoginView = () => import('@/views/LoginView.vue')
const RegisterView = () => import('@/views/RegisterView.vue')

// Admin views
const AdminDashboardView = () => import('@/views/admin/AdminDashboardView.vue')
const AdminBooksView = () => import('@/views/admin/AdminBooksView.vue')
const AdminBookFormView = () => import('@/views/admin/AdminBookFormView.vue')
const AdminCategoriesView = () => import('@/views/admin/AdminCategoriesView.vue')
const AdminAuthorsView = () => import('@/views/admin/AdminAuthorsView.vue')
const AdminOrdersView = () => import('@/views/admin/AdminOrdersView.vue')
const AdminReportsView = () => import('@/views/admin/AdminReportsView.vue')

// Layouts
const DefaultLayout = () => import('@/layouts/DefaultLayout.vue')
const AdminLayout = () => import('@/layouts/AdminLayout.vue')

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    // Customer routes
    {
      path: '/',
      component: DefaultLayout,
      children: [
        { path: '', name: 'home', component: HomeView },
        { path: 'books', name: 'books', component: BooksView },
        { path: 'books/:id', name: 'book-detail', component: BookDetailView, props: true },
        {
          path: 'cart',
          name: 'cart',
          component: CartView,
          meta: { requiresAuth: true },
        },
        {
          path: 'wishlist',
          name: 'wishlist',
          component: WishlistView,
          meta: { requiresAuth: true },
        },
        {
          path: 'checkout',
          name: 'checkout',
          component: CheckoutView,
          meta: { requiresAuth: true },
        },
        {
          path: 'orders',
          name: 'orders',
          component: OrdersView,
          meta: { requiresAuth: true },
        },
        {
          path: 'orders/:id',
          name: 'order-detail',
          component: OrderDetailView,
          props: true,
          meta: { requiresAuth: true },
        },
        {
          path: 'profile',
          name: 'profile',
          component: ProfileView,
          meta: { requiresAuth: true },
        },
        {
          path: 'profile/addresses',
          name: 'addresses',
          component: AddressesView,
          meta: { requiresAuth: true },
        },
      ],
    },
    // Auth routes (No Layout)
    { path: '/login', name: 'login', component: LoginView, meta: { requiresGuest: true } },
    { path: '/register', name: 'register', component: RegisterView, meta: { requiresGuest: true } },
    // Admin routes
    {
      path: '/admin',
      component: AdminLayout,
      meta: { requiresAuth: true, requiresAdmin: true },
      children: [
        { path: '', redirect: '/admin/dashboard' },
        { path: 'dashboard', name: 'admin-dashboard', component: AdminDashboardView },
        { path: 'books', name: 'admin-books', component: AdminBooksView },
        { path: 'books/new', name: 'admin-book-new', component: AdminBookFormView },
        { path: 'books/:id/edit', name: 'admin-book-edit', component: AdminBookFormView, props: true },
        { path: 'categories', name: 'admin-categories', component: AdminCategoriesView },
        { path: 'authors', name: 'admin-authors', component: AdminAuthorsView },
        { path: 'orders', name: 'admin-orders', component: AdminOrdersView },
        { path: 'reports', name: 'admin-reports', component: AdminReportsView },
      ],
    },
  ],
})

// Navigation guards
router.beforeEach(async (to) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.meta.requiresAdmin && !authStore.isAdmin) {
    return { name: 'home' }
  }

  if (to.meta.requiresGuest && authStore.isAuthenticated) {
    return { name: 'home' }
  }
})

export default router
