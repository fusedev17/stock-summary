<script setup lang="ts">
// Pass extra attrs (type, min, placeholder…) to the <input>, not the wrapper div.
defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{ label: string; clearable?: boolean }>(), { clearable: true })
const model = defineModel<string | number | null>()

const inputId = useId()

const hasValue = computed(() => model.value !== '' && model.value !== null && model.value !== undefined)
const showClear = computed(() => props.clearable && hasValue.value)
</script>

<template>
  <div class="flex min-w-0 flex-col gap-1">
    <label :for="inputId" class="text-sm font-medium text-zinc-600 dark:text-zinc-400">{{ label }}</label>
    <div
      class="flex h-10 items-center gap-1 border-b transition-colors duration-150 focus-within:border-primary-600"
      :class="hasValue ? 'border-primary-600' : 'border-zinc-300 dark:border-zinc-700'"
    >
      <input
        :id="inputId"
        v-model="model"
        v-bind="$attrs"
        class="h-full w-full min-w-0 bg-transparent px-1 text-[15px] text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:[color-scheme:dark]"
      >
      <button
        v-if="showClear"
        type="button"
        class="rounded p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600/40 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
        :aria-label="`ล้างค่า ${label}`"
        @click="model = ''"
      >
        <BaseIcon name="x" />
      </button>
    </div>
  </div>
</template>
