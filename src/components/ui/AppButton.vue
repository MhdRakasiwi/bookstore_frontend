<script setup lang="ts">
interface Props {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'xs' | 'sm' | 'md' | 'lg'
  loading?: boolean
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  full?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  loading: false,
  disabled: false,
  type: 'button',
  full: false,
})
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="[
      'inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900',
      full ? 'w-full' : '',
      disabled || loading ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer',
      // Size
      size === 'xs' ? 'px-2.5 py-1 text-xs' : '',
      size === 'sm' ? 'px-3.5 py-1.5 text-sm' : '',
      size === 'md' ? 'px-5 py-2.5 text-sm' : '',
      size === 'lg' ? 'px-6 py-3 text-base' : '',
      // Variant
      variant === 'primary' ? 'bg-[#8B2121] !text-[#FAF6EE] hover:bg-[#9E2B2B] text-[#3A2A1E] focus:ring-indigo-500 shadow-lg shadow-indigo-500/20' : '',
      variant === 'secondary' ? 'bg-[#E0D0AC] hover:bg-slate-600 text-[#3A2A1E] focus:ring-slate-500' : '',
      variant === 'outline' ? 'border border-[#8B2121] text-[#8B2121] hover:bg-[#9E2B2B]/10 focus:ring-indigo-500' : '',
      variant === 'ghost' ? 'text-[#6B4226] hover:bg-[#EDE2C8] hover:text-[#3A2A1E] focus:ring-slate-500' : '',
      variant === 'danger' ? 'bg-red-600 hover:bg-red-500 text-[#3A2A1E] focus:ring-red-500 shadow-lg shadow-red-500/20' : '',
    ]"
  >
    <!-- Loading spinner -->
    <svg v-if="loading" class="animate-spin -ml-1 w-4 h-4" fill="none" viewBox="0 0 24 24">
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
    <slot />
  </button>
</template>
