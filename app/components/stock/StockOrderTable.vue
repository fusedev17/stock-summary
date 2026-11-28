<script setup lang="ts">
import type { OrderLine, TransactionSide } from '#shared/types/stock'
import type { OrderSortKey } from '~/composables/useOrderTable'

const props = defineProps<{
  side: TransactionSide
  orders: OrderLine[]
  /** orderId keyword from the page filter, used as the starting search */
  highlight?: string
}>()

/** Above this many rows the table scrolls inside a fixed-height box */
const MAX_ROWS_WITHOUT_SCROLL = 8
const COPY_FEEDBACK_MS = 2000

const {
  query,
  appliedQuery,
  hasQuery,
  sortKey,
  sortDirection,
  visibleOrders,
  visibleTotals,
  toggleSort,
  clearQuery,
} = useOrderTable(() => props.orders, () => props.highlight)

const copyStatus = ref<'idle' | 'copied' | 'failed'>('idle')

const sideStyle = computed(() => (props.side === 'buy'
  ? {
      label: 'ซื้อ',
      headingClass: 'text-primary-700 dark:text-primary-300',
      gradeClass: 'bg-primary-600/10 text-primary-700 dark:bg-primary-400/15 dark:text-primary-300',
    }
  : {
      label: 'ขาย',
      headingClass: 'text-secondary-700 dark:text-secondary-300',
      gradeClass: 'bg-secondary-600/10 text-secondary-700 dark:bg-secondary-400/15 dark:text-secondary-300',
    }))

const sortOptions = computed(() => [
  { key: 'date', label: 'วันที่' },
  { key: 'weight', label: 'กก.' },
  { key: 'orderId', label: sortKey.value === 'orderId' && sortDirection.value === 'desc' ? 'เลขออเดอร์ Z→A' : 'เลขออเดอร์ A→Z' },
] satisfies { key: OrderSortKey; label: string }[])

const isScrollable = computed(() => visibleOrders.value.length > MAX_ROWS_WITHOUT_SCROLL)
const hasNoMatch = computed(() => hasQuery.value && visibleOrders.value.length === 0)

let copyResetTimer: ReturnType<typeof setTimeout> | undefined

async function handleCopyAll() {
  clearTimeout(copyResetTimer)
  try {
    await navigator.clipboard.writeText(visibleOrders.value.map(order => order.orderId).join('\n'))
    copyStatus.value = 'copied'
  }
  catch {
    copyStatus.value = 'failed'
  }
  copyResetTimer = setTimeout(() => (copyStatus.value = 'idle'), COPY_FEEDBACK_MS)
}

onBeforeUnmount(() => clearTimeout(copyResetTimer))

const headCellClass = 'sticky top-0 border-b border-zinc-200 bg-white px-3 py-2 text-xs font-normal text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900'
const footCellClass = 'sticky bottom-0 border-y border-zinc-200 bg-white px-3 py-2.5 font-semibold dark:border-zinc-800 dark:bg-zinc-900'
const linkButtonClass = 'rounded-sm text-sm text-primary-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600/40 dark:text-primary-300'
</script>

<template>
  <section class="flex min-w-0 flex-col gap-3 rounded-ui border border-zinc-200 bg-white p-4 sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <h4 class="font-semibold" :class="sideStyle.headingClass">
        ออเดอร์ฝั่ง{{ sideStyle.label }}
        <span class="ms-2 text-sm font-normal text-zinc-500 tabular-nums">{{ orders.length }} ออเดอร์</span>
      </h4>

      <div class="flex w-full gap-2 sm:w-auto">
        <label
          class="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-ui border border-zinc-300 px-3 text-zinc-400 transition-colors duration-150 focus-within:border-primary-600 focus-within:ring-1 focus-within:ring-primary-600 sm:w-68 sm:flex-none dark:border-zinc-700"
        >
          <BaseIcon name="search" />
          <input
            v-model="query"
            type="search"
            :aria-label="`ค้นหาเลขออเดอร์ฝั่ง${sideStyle.label}`"
            placeholder="ค้นหาเลขออเดอร์"
            class="h-full w-full min-w-0 bg-transparent font-mono text-sm text-zinc-900 placeholder:font-sans placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
          >
        </label>
        <BaseButton :disabled="!visibleOrders.length" class="shrink-0" @click="handleCopyAll">
          <BaseIcon :name="copyStatus === 'copied' ? 'check' : 'copy'" />
          <span aria-live="polite">{{ copyStatus === 'copied' ? 'คัดลอกแล้ว' : copyStatus === 'failed' ? 'คัดลอกไม่สำเร็จ' : 'คัดลอกทั้งหมด' }}</span>
        </BaseButton>
      </div>
    </header>

    <p v-if="!orders.length" class="py-4 text-sm text-zinc-400">
      ไม่มีออเดอร์ฝั่ง{{ sideStyle.label }}
    </p>

    <template v-else>
      <div role="group" aria-label="เรียงตาม" class="flex flex-wrap items-center gap-2 text-sm">
        <span class="text-zinc-500" aria-hidden="true">เรียงตาม</span>
        <button
          v-for="option in sortOptions"
          :key="option.key"
          type="button"
          class="h-7 rounded-ui border px-2.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600/40"
          :class="sortKey === option.key
            ? 'border-transparent bg-primary-600/10 font-medium text-primary-700 dark:bg-primary-400/15 dark:text-primary-300'
            : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800'"
          :aria-pressed="sortKey === option.key"
          @click="toggleSort(option.key)"
        >
          {{ option.label }}<template v-if="sortKey === option.key">
            {{ sortDirection === 'asc' ? '↑' : '↓' }}
          </template>
        </button>
      </div>

      <div v-if="hasNoMatch" class="flex flex-col items-start gap-1 border-y border-zinc-200 py-6 dark:border-zinc-800">
        <p class="text-sm text-zinc-600 dark:text-zinc-400">
          ไม่พบเลขออเดอร์ที่มี "<span class="font-mono">{{ appliedQuery.trim() }}</span>"
        </p>
        <button type="button" :class="linkButtonClass" @click="clearQuery">
          ล้างคำค้นเพื่อดูทั้ง {{ orders.length }} ออเดอร์
        </button>
      </div>

      <template v-else>
        <div :class="isScrollable ? 'max-h-80 overflow-auto' : 'overflow-x-auto'">
          <table class="w-full min-w-[640px] table-fixed border-separate border-spacing-0 text-sm tabular-nums">
            <caption class="sr-only">
              ออเดอร์ฝั่ง{{ sideStyle.label }} แยกตามเลขออเดอร์
            </caption>
            <colgroup>
              <col class="w-[36%]">
              <col class="w-[14%]">
              <col class="w-[12%]">
              <col class="w-[12%]">
              <col class="w-[13%]">
              <col class="w-[13%]">
            </colgroup>

            <thead>
              <tr>
                <th scope="col" :class="headCellClass" class="text-left">
                  เลขออเดอร์
                </th>
                <th scope="col" :class="headCellClass" class="text-left">
                  วันที่ปิด
                </th>
                <th scope="col" :class="headCellClass" class="text-center">
                  เกรด
                </th>
                <th scope="col" :class="headCellClass" class="text-right">
                  กก.
                </th>
                <th scope="col" :class="headCellClass" class="text-right">
                  บาท/กก.
                </th>
                <th scope="col" :class="headCellClass" class="text-right">
                  ยอด (บาท)
                </th>
              </tr>
            </thead>

            <tbody class="[&>tr:not(:last-child)>td]:border-b [&>tr>td]:border-zinc-100 dark:[&>tr>td]:border-zinc-800">
              <tr v-for="order in visibleOrders" :key="order.orderId">
                <td class="truncate px-3 py-2.5 font-mono text-[15px]">
                  <template v-for="(segment, index) in splitOrderId(order.orderId, appliedQuery)" :key="index">
                    <mark
                      v-if="segment.isMatch"
                      class="rounded-xs bg-primary-600/15 dark:bg-primary-400/25"
                      :class="segment.isPrefix ? 'text-zinc-400 dark:text-zinc-500' : 'text-zinc-900 dark:text-zinc-100'"
                    >{{ segment.text }}</mark>
                    <span v-else :class="segment.isPrefix ? 'text-zinc-400 dark:text-zinc-500' : 'text-zinc-900 dark:text-zinc-100'">{{ segment.text }}</span>
                  </template>
                </td>
                <td class="px-3 py-2.5 whitespace-nowrap">
                  {{ formatThaiShortDate(order.finishedDate) }}
                </td>
                <td class="px-3 py-2.5">
                  <span class="flex flex-wrap justify-center gap-1">
                    <span v-for="grade in order.grades" :key="grade" class="rounded px-1.5 text-xs leading-5" :class="sideStyle.gradeClass">
                      {{ grade }}
                    </span>
                  </span>
                </td>
                <td class="px-3 py-2.5 text-right">
                  {{ formatQuantityFixed(order.weightKg) }}
                </td>
                <td class="px-3 py-2.5 text-right whitespace-nowrap">
                  {{ formatPriceRange(order.priceMin, order.priceMax) }}
                </td>
                <td class="px-3 py-2.5 text-right">
                  {{ formatMoney(order.amount) }}
                </td>
              </tr>
            </tbody>

            <tfoot>
              <tr>
                <th scope="row" colspan="3" :class="footCellClass" class="text-left">
                  รวม {{ visibleOrders.length }} ออเดอร์{{ hasQuery ? 'ที่ตรงคำค้น' : '' }}
                </th>
                <td :class="footCellClass" class="text-right">
                  {{ formatQuantityFixed(visibleTotals.weightKg) }}
                </td>
                <td :class="footCellClass" />
                <td :class="footCellClass" class="text-right">
                  {{ formatMoney(visibleTotals.amount) }}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <button v-if="hasQuery" type="button" class="self-start" :class="linkButtonClass" @click="clearQuery">
          ล้างคำค้นเพื่อดูทั้ง {{ orders.length }} ออเดอร์
        </button>
      </template>
    </template>
  </section>
</template>
