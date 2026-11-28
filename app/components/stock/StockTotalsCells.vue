<script setup lang="ts">
import type { SideSummary, StockTotals } from '#shared/types/stock'

// Renders 8 <td>s (buy ×3, sell ×3, remaining ×2) to drop into a table row.
// Shared by product rows and category subtotal rows in StockSummaryTable.
defineProps<{ totals: StockTotals }>()

const SIDES = ['buy', 'sell'] as const

// Show '–' instead of 0 when a side has no orders at all.
function hasOrders(side: SideSummary) {
  return side.orderIds.length > 0
}
</script>

<template>
  <template v-for="sideKey in SIDES" :key="sideKey">
    <td class="px-4 py-4 text-right font-semibold">
      {{ hasOrders(totals[sideKey]) ? formatQuantity(totals[sideKey].quantity) : '–' }}
    </td>
    <td class="whitespace-nowrap px-4 py-4 text-right text-zinc-500 dark:text-zinc-400">
      {{ formatPriceRange(totals[sideKey].priceMin, totals[sideKey].priceMax) }}
    </td>
    <td class="px-4 py-4 text-right">
      {{ hasOrders(totals[sideKey]) ? formatMoney(totals[sideKey].amount) : '–' }}
    </td>
  </template>

  <td class="px-4 py-4 text-right">
    <span
      class="inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 font-semibold"
      :class="totals.remainingQuantity < 0
        ? 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'
        : 'bg-primary-50 text-primary-700 dark:bg-primary-950 dark:text-primary-200'"
    >
      {{ formatQuantity(totals.remainingQuantity) }}
    </span>
  </td>
  <td class="px-4 py-4 text-right font-semibold" :class="totals.remainingAmount < 0 && 'text-red-600 dark:text-red-400'">
    {{ formatMoney(totals.remainingAmount) }}
  </td>
</template>
