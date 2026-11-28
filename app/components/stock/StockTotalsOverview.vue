<script setup lang="ts">
import type { StockTotals } from '#shared/types/stock'

const props = defineProps<{ totals: StockTotals }>()

const sideCards = computed(() => [
  {
    key: 'buy',
    label: 'ซื้อ',
    icon: 'arrow-down-left',
    summary: props.totals.buy,
    accentClass: 'border-primary-600',
    iconClass: 'bg-primary-50 text-primary-600 dark:bg-primary-950 dark:text-primary-300',
  },
  {
    key: 'sell',
    label: 'ขาย',
    icon: 'arrow-up-right',
    summary: props.totals.sell,
    accentClass: 'border-secondary-600',
    iconClass: 'bg-secondary-50 text-secondary-600 dark:bg-secondary-950 dark:text-secondary-300',
  },
] as const)
</script>

<template>
  <section aria-labelledby="stock-totals-heading" class="flex flex-col gap-3">
    <h2 id="stock-totals-heading" class="font-semibold">
      สรุปซื้อ / ขาย / คงเหลือ
    </h2>

    <div class="grid gap-4 md:grid-cols-3">
      <div
        v-for="card in sideCards"
        :key="card.key"
        class="rounded-ui border-t-4 bg-white p-5 shadow-sm ring-1 ring-zinc-900/5 dark:bg-zinc-900 dark:ring-white/10"
        :class="card.accentClass"
      >
        <div class="flex items-center gap-2">
          <span class="flex size-8 items-center justify-center rounded-full" :class="card.iconClass">
            <BaseIcon :name="card.icon" />
          </span>
          <p class="font-semibold">
            {{ card.label }}
          </p>
          <span class="ms-auto inline-flex items-center gap-1 text-sm text-zinc-500">
            <BaseIcon name="file-text" />{{ card.summary.orderIds.length }} ออเดอร์
          </span>
        </div>
        <p class="mt-4 text-2xl font-semibold tabular-nums">
          {{ formatQuantity(card.summary.quantity) }} <span class="text-sm font-normal text-zinc-500">กก.</span>
        </p>
        <dl class="mt-3 grid grid-cols-2 gap-y-1.5 border-t border-zinc-100 pt-3 text-sm tabular-nums dark:border-zinc-800">
          <dt class="text-zinc-500">
            ยอดรวม{{ card.label }}
          </dt>
          <dd class="text-right font-semibold">
            {{ formatMoney(card.summary.amount) }} บาท
          </dd>
          <dt class="text-zinc-500">
            ช่วงราคา{{ card.label }}
          </dt>
          <dd class="text-right">
            {{ formatPriceRange(card.summary.priceMin, card.summary.priceMax) }} บาท/กก.
          </dd>
        </dl>
      </div>

      <div class="rounded-ui bg-primary-600 p-5 text-white shadow-sm">
        <div class="flex items-center gap-2">
          <span class="flex size-8 items-center justify-center rounded-full bg-white/15">
            <BaseIcon name="scale" />
          </span>
          <p class="font-semibold">
            คงเหลือ
          </p>
        </div>
        <dl class="mt-4 flex flex-col gap-3 tabular-nums">
          <div>
            <dt class="text-xs text-white/75">
              จำนวนคงเหลือ = จำนวนซื้อรวม − จำนวนขายรวม
            </dt>
            <dd class="text-2xl font-semibold">
              {{ formatQuantity(totals.remainingQuantity) }} <span class="text-sm font-normal text-white/75">กก.</span>
            </dd>
          </div>
          <div class="border-t border-white/15 pt-3">
            <dt class="text-xs text-white/75">
              จำนวนเงินคงเหลือ = ยอดรวมซื้อ − ยอดรวมขาย
            </dt>
            <dd class="text-2xl font-semibold">
              {{ formatMoney(totals.remainingAmount) }} <span class="text-sm font-normal text-white/75">บาท</span>
            </dd>
          </div>
        </dl>
      </div>
    </div>
  </section>
</template>
