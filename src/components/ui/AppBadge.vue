<script setup lang="ts">
import { computed } from 'vue'
import { getOrderStatusConfig } from '@/utils/formatters'

interface Props {
  status: string
  type?: 'order' | 'custom'
  label?: string
  color?: string
  bg?: string
}

const props = withDefaults(defineProps<Props>(), { type: 'order' })

const config = computed(() => {
  if (props.type === 'custom' && props.label) {
    return { label: props.label, color: props.color || 'text-[#8A5E35]', bg: props.bg || 'bg-slate-400/10' }
  }
  return getOrderStatusConfig(props.status)
})
</script>

<template>
  <span
    :class="[
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
      config.bg,
      config.color,
    ]"
  >
    <span class="w-1.5 h-1.5 rounded-full mr-1.5 bg-current opacity-70" />
    {{ config.label }}
  </span>
</template>
