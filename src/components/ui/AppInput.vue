<script setup lang="ts">
interface Props {
  modelValue?: string | number
  label?: string
  placeholder?: string
  type?: string
  error?: string
  disabled?: boolean
  required?: boolean
  hint?: string
}

defineProps<Props>()
defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label v-if="label" class="text-sm font-medium text-[#6B4226]">
      {{ label }}
      <span v-if="required" class="text-[#8B2121] ml-0.5">*</span>
    </label>
    <div class="relative">
      <slot name="prefix" />
      <input
        :type="type || 'text'"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :required="required"
        @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
        :class="[
          'w-full bg-[#EDE2C8] border rounded-xl px-4 py-2.5 text-sm text-[#3A2A1E] placeholder-slate-500 transition-all duration-200 focus:outline-none focus:ring-2',
          error
            ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500/30'
            : 'border-[#E0D0AC] focus:border-[#8B2121] focus:ring-indigo-500/30',
          disabled ? 'opacity-60 cursor-not-allowed' : '',
          $slots.prefix ? 'pl-10' : '',
        ]"
      />
      <slot name="suffix" />
    </div>
    <p v-if="error" class="text-xs text-red-400 flex items-center gap-1">
      <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
        <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
      </svg>
      {{ error }}
    </p>
    <p v-else-if="hint" class="text-xs text-[#A97C55]">{{ hint }}</p>
  </div>
</template>
