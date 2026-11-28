<script setup lang="ts">
import type { Grade } from '#shared/types/stock'
import type { StockSummaryPageGroup } from '~/utils/paginateStockSummary'

const props = defineProps<{
  groups: StockSummaryPageGroup[]
  grades: readonly Grade[]
  /** Number of rows on previous pages, so row numbers continue across pages */
  rowOffset: number
}>()

/** Must match the number of <th> columns in the header; update it when adding a column. */
const COLUMN_COUNT = 11

// Categories start expanded, product rows start collapsed, hence the two opposite sets.
const collapsedCategoryIds = ref(new Set<string>())
const expandedRowIds = ref(new Set<string>())

const rowNumberById = computed(() => {
  const numbers = new Map<string, number>()
  let rowNumber = props.rowOffset
  for (const group of props.groups) {
    for (const row of group.subCategories) numbers.set(row.subCategoryId, ++rowNumber)
  }
  return numbers
})

// Returns a new Set instead of mutating, so the ref change is always picked up.
function toggleInSet(source: Set<string>, id: string) {
  const next = new Set(source)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  return next
}

function toggleCategory(categoryId: string) {
  collapsedCategoryIds.value = toggleInSet(collapsedCategoryIds.value, categoryId)
}

function toggleRow(subCategoryId: string) {
  expandedRowIds.value = toggleInSet(expandedRowIds.value, subCategoryId)
}

const headCellClass = 'px-4 py-3 font-semibold'
</script>

<template>
  <div class="overflow-hidden rounded-ui bg-white shadow-sm ring-1 ring-zinc-900/5 dark:bg-zinc-900 dark:ring-white/10">
    <div class="overflow-x-auto">
      <table class="w-full min-w-[1100px] border-collapse text-sm tabular-nums">
        <caption class="sr-only">
          สรุปซื้อ ขาย และคงเหลือ รายสินค้า (หมวดหมู่ย่อย) ภายใต้หมวดหมู่
        </caption>

        <thead class="bg-primary-600 text-white">
          <tr>
            <th rowspan="2" scope="col" :class="headCellClass" class="w-14 text-left">
              ลำดับ
            </th>
            <th rowspan="2" scope="col" :class="headCellClass" class="text-left">
              สินค้า
            </th>
            <th scope="colgroup" colspan="3" class="border-b border-white/15 bg-primary-700 px-4 py-2 text-left">
              <span class="inline-flex items-center gap-1.5 font-semibold"><BaseIcon name="arrow-down-left" />ซื้อ</span>
            </th>
            <th scope="colgroup" colspan="3" class="border-b border-white/15 bg-secondary-600 px-4 py-2 text-left">
              <span class="inline-flex items-center gap-1.5 font-semibold"><BaseIcon name="arrow-up-right" />ขาย</span>
            </th>
            <th scope="colgroup" colspan="2" class="border-b border-white/15 bg-primary-800 px-4 py-2 text-left">
              <span class="inline-flex items-center gap-1.5 font-semibold"><BaseIcon name="scale" />คงเหลือ</span>
            </th>
            <th rowspan="2" scope="col" :class="headCellClass" class="w-24 text-center">
              รายละเอียด
            </th>
          </tr>
          <tr class="text-xs">
            <th scope="col" class="bg-primary-700/60 px-4 py-2 text-right font-medium">
              จำนวน (กก.)
            </th>
            <th scope="col" class="bg-primary-700/60 px-4 py-2 text-right font-medium">
              ราคา (บาท/กก.)
            </th>
            <th scope="col" class="bg-primary-700/60 px-4 py-2 text-right font-medium">
              ยอดรวม (บาท)
            </th>
            <th scope="col" class="bg-secondary-700/70 px-4 py-2 text-right font-medium">
              จำนวน (กก.)
            </th>
            <th scope="col" class="bg-secondary-700/70 px-4 py-2 text-right font-medium">
              ราคา (บาท/กก.)
            </th>
            <th scope="col" class="bg-secondary-700/70 px-4 py-2 text-right font-medium">
              ยอดรวม (บาท)
            </th>
            <th scope="col" class="bg-primary-800/70 px-4 py-2 text-right font-medium">
              จำนวน (กก.)
            </th>
            <th scope="col" class="bg-primary-800/70 px-4 py-2 text-right font-medium">
              เงิน (บาท)
            </th>
          </tr>
        </thead>

        <tbody v-for="group in groups" :key="group.category.categoryId">
          <!-- category band, like a batch header -->
          <tr class="border-t border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-800/50">
            <td :colspan="COLUMN_COUNT" class="p-0">
              <button
                type="button"
                class="group flex w-full items-center gap-3 px-3 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-600/40"
                :aria-expanded="!collapsedCategoryIds.has(group.category.categoryId)"
                @click="toggleCategory(group.category.categoryId)"
              >
                <span class="flex size-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 shadow-sm group-hover:text-primary-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                  <BaseIcon :name="collapsedCategoryIds.has(group.category.categoryId) ? 'chevron-down' : 'chevron-up'" />
                </span>
                <span class="inline-flex items-center gap-2 rounded-ui border border-zinc-200 bg-white px-3 py-1.5 font-semibold text-primary-700 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-primary-300">
                  <BaseIcon name="package" />
                  <span class="font-mono text-xs text-primary-500">{{ group.category.categoryId }}</span>
                  {{ group.category.categoryName }}
                </span>
                <span class="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700 dark:bg-primary-950 dark:text-primary-200">
                  {{ group.category.subCategories.length }} สินค้า
                </span>
                <span class="hidden items-center gap-1 text-sm text-zinc-500 sm:inline-flex">
                  <BaseIcon name="file-text" />
                  ซื้อ {{ group.category.totals.buy.orderIds.length }} · ขาย {{ group.category.totals.sell.orderIds.length }} ออเดอร์
                </span>
                <span v-if="group.isContinued" class="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                  ต่อจากหน้าก่อน
                </span>
                <span class="ms-auto text-sm text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300">
                  {{ collapsedCategoryIds.has(group.category.categoryId) ? 'คลิกเพื่อขยาย' : 'คลิกเพื่อย่อ' }}
                </span>
              </button>
            </td>
          </tr>

          <template v-if="!collapsedCategoryIds.has(group.category.categoryId)">
            <template v-for="row in group.subCategories" :key="row.subCategoryId">
              <tr class="border-t border-zinc-100 transition-colors duration-150 dark:border-zinc-800" :class="expandedRowIds.has(row.subCategoryId) ? 'bg-primary-50/50 dark:bg-primary-950/20' : 'hover:bg-zinc-50/80 dark:hover:bg-zinc-800/30'">
                <td class="px-4 py-4 text-zinc-500">
                  {{ rowNumberById.get(row.subCategoryId) }}
                </td>
                <th scope="row" class="px-4 py-4 text-left font-normal">
                  <span class="block font-mono text-xs font-semibold text-primary-600 dark:text-primary-300">{{ row.subCategoryId }}</span>
                  <span class="block text-[15px] text-zinc-900 dark:text-zinc-100">{{ row.subCategoryName }}</span>
                </th>
                <StockTotalsCells :totals="row" />
                <td class="px-4 py-3 text-center">
                  <button
                    type="button"
                    class="inline-flex size-10 items-center justify-center rounded-ui transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600/40"
                    :class="expandedRowIds.has(row.subCategoryId)
                      ? 'bg-primary-600 text-white'
                      : 'bg-zinc-100 text-primary-600 hover:bg-primary-50 dark:bg-zinc-800 dark:text-primary-300'"
                    :aria-expanded="expandedRowIds.has(row.subCategoryId)"
                    :aria-controls="`detail-${row.subCategoryId}`"
                    :aria-label="`ดูเกรดและเลขออเดอร์ของ ${row.subCategoryName}`"
                    @click="toggleRow(row.subCategoryId)"
                  >
                    <BaseIcon :name="expandedRowIds.has(row.subCategoryId) ? 'eye-off' : 'eye'" class="size-5" />
                  </button>
                </td>
              </tr>
              <tr v-if="expandedRowIds.has(row.subCategoryId)" :id="`detail-${row.subCategoryId}`" class="bg-primary-50/30 dark:bg-primary-950/10">
                <td :colspan="COLUMN_COUNT" class="border-t border-dashed border-primary-200 px-6 py-5 dark:border-primary-900">
                  <StockRowDetail :totals="row" :grades="grades" />
                </td>
              </tr>
            </template>
          </template>

          <!-- category subtotal (whole category, every page) -->
          <tr class="border-t border-zinc-200 bg-primary-50/40 text-zinc-800 dark:border-zinc-700 dark:bg-primary-950/20 dark:text-zinc-200">
            <th scope="row" colspan="2" class="px-4 py-3 text-left text-sm font-semibold">
              รวม{{ group.category.categoryName }}
            </th>
            <StockTotalsCells :totals="group.category.totals" />
            <td />
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="$slots.footer" class="border-t border-zinc-200 px-4 py-3 dark:border-zinc-800">
      <slot name="footer" />
    </div>
  </div>
</template>
