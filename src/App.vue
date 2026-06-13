<script setup lang="ts">
import { RouterView } from 'vue-router'
import AppAlert from '@/components/ui/AppAlert.vue'
import { watch, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'

const authStore = useAuthStore()
const cartStore = useCartStore()
const wishlistStore = useWishlistStore()

function loadUserData() {
  if (authStore.isAuthenticated) {
    cartStore.fetchCart()
    wishlistStore.fetchWishlist()
  } else {
    cartStore.clearCart()
    wishlistStore.clearWishlist()
  }
}

onMounted(() => {
  loadUserData()
})

watch(() => authStore.isAuthenticated, () => {
  loadUserData()
})
</script>

<template>
  <RouterView v-slot="{ Component, route }">
    <Transition name="page" mode="out-in">
      <component :is="Component" :key="route.path" />
    </Transition>
  </RouterView>
  <AppAlert />
</template>
