<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'

interface Props {
  modelValue: boolean
  title?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

const props = withDefaults(defineProps<Props>(), { size: 'md' })
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

function close() {
  emit('update:modelValue', false)
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.modelValue) close()
}

onMounted(() => document.addEventListener('keydown', handleKeydown))
onUnmounted(() => document.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        @click.self="close"
      >
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-black/70 backdrop-blur-sm" @click="close" />
        <!-- Panel -->
        <div
          :class="[
            'relative z-10 bg-[#FAF6EE] border border-[#E0D0AC]/60 rounded-2xl shadow-2xl w-full',
            size === 'sm' ? 'max-w-sm' : '',
            size === 'md' ? 'max-w-md' : '',
            size === 'lg' ? 'max-w-lg' : '',
            size === 'xl' ? 'max-w-2xl' : '',
          ]"
        >
          <!-- Header -->
          <div v-if="title || $slots.header" class="flex items-center justify-between px-6 pt-5 pb-4 border-b border-[#DDD0B8]">
            <slot name="header">
              <h3 class="text-lg font-semibold text-[#3A2A1E]">{{ title }}</h3>
            </slot>
            <button
              @click="close"
              class="p-1.5 rounded-lg text-[#8A5E35] hover:text-[#3A2A1E] hover:bg-[#EDE2C8] transition-colors"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <!-- Body -->
          <div class="px-6 py-5">
            <slot />
          </div>
          <!-- Footer -->
          <div v-if="$slots.footer" class="px-6 pb-5 pt-2 flex gap-3 justify-end">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
