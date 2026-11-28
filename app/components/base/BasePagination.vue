<script setup lang="ts">
const props = withDefaults(defineProps<{
  totalItems: number
  itemLabel?: string
  pageSizeOptions?: number[]
}>(), {
  itemLabel: 'รายการ',
  pageSizeOptions: () => [10, 20, 50],
})
const page = defineModel<number>('page', { required: true })
const pageSize = defineModel<number>('pageSize', { required: true })

const pageSizeSelectOptions = computed(() => props.pageSizeOptions.map(size => ({ value: String(size), label: String(size) })))
const pageSizeModel = computed({
  get: () => String(pageSize.value),
  set: (value: string) => (pageSize.value = Number(value)),
})

const pageCount = computed(() => Math.max(1, Math.ceil(props.totalItems / pageSize.value)))
const rangeStart = computed(() => (props.totalItems ? (page.value - 1) * pageSize.value + 1 : 0))
const rangeEnd = computed(() => Math.min(page.value * pageSize.value, props.totalItems))

// 1 … 4 5 6 … 12 — first, last, and neighbours of the current page
const pageItems = computed(() => {
  const pages = new Set([1, pageCount.value, page.value - 1, page.value, page.value + 1])
  const sorted = [...pages].filter(p => p >= 1 && p <= pageCount.value).sort((a, b) => a - b)
  return sorted.flatMap((p, index) => (index > 0 && p - sorted[index - 1]! > 1 ? ['gap' as const, p] : [p]))
})

const pageButtonClass = 'inline-flex size-9 items-center justify-center rounded-ui text-sm tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600/40 disabled:cursor-not-allowed disabled:opacity-30'

function goTo(target: number) {
  page.value = Math.min(Math.max(target, 1), pageCount.value)
}

// Keep the current page in range when the item count shrinks (e.g. after filtering).
watch(pageCount, () => goTo(page.value))
watch(pageSize, () => (page.value = 1))
</script>

<template>
  <nav aria-label="เปลี่ยนหน้า" class="flex flex-wrap items-center justify-between gap-3 text-sm">
    <div class="flex items-center gap-4 text-zinc-600 dark:text-zinc-400">
      <BaseSelect v-model="pageSizeModel" variant="compact" label="แถวต่อหน้า:" :options="pageSizeSelectOptions" />

      <p class="tabular-nums">
        {{ rangeStart }}–{{ rangeEnd }} จาก {{ totalItems }} {{ itemLabel }}
      </p>
    </div>

    <ul class="flex items-center gap-1">
      <li>
        <button type="button" :class="pageButtonClass" class="text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800" :disabled="page <= 1" aria-label="หน้าก่อนหน้า" @click="goTo(page - 1)">
          <BaseIcon name="chevron-left" />
        </button>
      </li>
      <li v-for="(item, index) in pageItems" :key="`${item}-${index}`">
        <span v-if="item === 'gap'" class="px-1 text-zinc-400">…</span>
        <button
          v-else
          type="button"
          :class="[pageButtonClass, item === page
            ? 'bg-primary-600 font-semibold text-white shadow-sm'
            : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800']"
          :aria-current="item === page ? 'page' : undefined"
          @click="goTo(item)"
        >
          {{ item }}
        </button>
      </li>
      <li>
        <button type="button" :class="pageButtonClass" class="text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800" :disabled="page >= pageCount" aria-label="หน้าถัดไป" @click="goTo(page + 1)">
          <BaseIcon name="chevron-right" />
        </button>
      </li>
    </ul>
  </nav>
</template>
