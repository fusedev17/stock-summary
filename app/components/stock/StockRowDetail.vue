<script setup lang="ts">
import type { Grade, StockTotals } from '#shared/types/stock'

const props = defineProps<{
  totals: StockTotals
  grades: readonly Grade[]
}>()

const { filter } = useStockFilter()

const sides = computed(() => [
  {
    key: 'buy',
    label: 'ซื้อ',
    summary: props.totals.buy,
    labelClass: 'text-primary-700 dark:text-primary-300',
    barClass: 'bg-primary-600',
  },
  {
    key: 'sell',
    label: 'ขาย',
    summary: props.totals.sell,
    labelClass: 'text-secondary-700 dark:text-secondary-300',
    barClass: 'bg-secondary-600',
  },
] as const)

/** Bar width: this grade's share of the side's total kg. */
function gradeShare(quantity: number, total: number) {
  return total > 0 ? `${(quantity / total) * 100}%` : '0%'
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="grid gap-6 md:grid-cols-2">
      <section v-for="side in sides" :key="side.key" class="flex min-w-0 flex-col gap-3">
        <h4 class="text-sm font-semibold" :class="side.labelClass">
          ฝั่ง{{ side.label }}
          <span class="ms-1 font-normal text-zinc-500">ราคา {{ formatPriceRange(side.summary.priceMin, side.summary.priceMax) }} บาท/กก.</span>
        </h4>

        <div>
          <p class="mb-1.5 text-xs font-medium text-zinc-500">
            จำนวน{{ side.label }}แยกตามเกรด (กก.)
          </p>
          <dl class="grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-3 gap-y-1 text-sm tabular-nums">
            <template v-for="grade in grades" :key="grade">
              <dt class="text-zinc-600 dark:text-zinc-400">
                เกรด {{ grade }}
              </dt>
              <div class="h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800" aria-hidden="true">
                <div class="h-full rounded-full" :class="side.barClass" :style="{ width: gradeShare(side.summary.quantityByGrade[grade], side.summary.quantity) }" />
              </div>
              <dd class="text-right" :class="side.summary.quantityByGrade[grade] ? 'font-medium' : 'text-zinc-400'">
                {{ formatQuantity(side.summary.quantityByGrade[grade]) }}
              </dd>
            </template>
          </dl>
        </div>
      </section>
    </div>

    <StockOrderTable
      v-for="side in sides"
      :key="side.key"
      :side="side.key"
      :orders="side.summary.orders"
      :highlight="filter.orderId.trim()"
    />
  </div>
</template>
