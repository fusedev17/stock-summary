<script setup lang="ts">
type ButtonVariant = 'primary' | 'outline' | 'ghost'

withDefaults(defineProps<{ variant?: ButtonVariant }>(), { variant: 'outline' })

const variantClass = {
  primary: 'bg-primary-600 text-white hover:bg-primary-700',
  outline: 'border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800',
  ghost: 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100',
} satisfies Record<ButtonVariant, string>
</script>

<template>
  <button
    type="button"
    class="inline-flex h-9 items-center justify-center gap-1.5 rounded-ui px-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600/40 disabled:cursor-not-allowed disabled:opacity-50"
    :class="variantClass[variant]"
  >
    <slot />
  </button>
</template>
