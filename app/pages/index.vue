<script setup lang="ts">
import { GRADES } from '#shared/types/stock'

useHead({ title: 'สรุปซื้อ-ขาย-คงเหลือ' })

const stockService = useStockService()
const categoryStore = useCategoryStore()
const { categoryById, subCategoryById } = storeToRefs(categoryStore)
const { filter, activeFilterCount, resetFilter } = useStockFilter()

// Both endpoints load together: transactions for the numbers, product list for names and filter options.
const { data: stockLines, status, refresh } = await useAsyncData(
  'stock-lines',
  async () => {
    const [lines] = await Promise.all([stockService.listLines(), categoryStore.fetchCategories()])
    return lines
  },
  { default: () => [] },
)

// Data flow: raw grade lines → filter → Category/SubCategory summary → current page.
// Everything after the fetch runs client-side, so changing a filter never re-hits the API.
const filteredLines = computed(() => filterStockLines(stockLines.value, filter.value))
const stockSummary = computed(() => summarizeStock(filteredLines.value, categoryById.value, subCategoryById.value))
const visibleGrades = computed(() => (filter.value.grades.length ? filter.value.grades : GRADES))

const currentPage = ref(1)
const pageSize = ref(10)
const totalRows = computed(() => countSummaryRows(stockSummary.value))
const pageGroups = computed(() => paginateStockSummary(stockSummary.value, currentPage.value, pageSize.value))

const dataDateRange = computed(() => {
  const dates = stockLines.value.map(line => line.finishedDate).sort()
  return dates.length ? `${formatThaiDate(dates[0]!)} – ${formatThaiDate(dates.at(-1)!)}` : ''
})

// Any filter change can shrink the result, so go back to page 1.
watch(filter, () => (currentPage.value = 1), { deep: true })
</script>

<template>
  <div class="mx-auto flex max-w-screen-2xl flex-col gap-6 px-4 py-6 md:px-6">
    <header>
      <h1 class="text-2xl font-semibold">
        สรุปซื้อ ขาย คงเหลือ
      </h1>
      <p class="text-sm text-zinc-500">
        รายสินค้า (หมวดหมู่ย่อย) ภายใต้หมวดหมู่<template v-if="dataDateRange">
          · ข้อมูลออเดอร์ {{ dataDateRange }}
        </template>
      </p>
    </header>

    <StockFilterPanel />

    <!-- loading -->
    <div v-if="status === 'pending' || status === 'idle'" class="flex flex-col gap-2" aria-busy="true" aria-label="กำลังโหลดข้อมูล">
      <div class="h-6 w-48 animate-pulse rounded-ui bg-zinc-200 motion-reduce:animate-none dark:bg-zinc-800" />
      <div class="h-20 animate-pulse rounded-ui bg-primary-200/60 motion-reduce:animate-none dark:bg-primary-950" />
      <div v-for="row in 6" :key="row" class="h-14 animate-pulse rounded-ui bg-white motion-reduce:animate-none dark:bg-zinc-900" />
    </div>

    <!-- error -->
    <div v-else-if="status === 'error'" role="alert" class="flex flex-wrap items-center justify-between gap-3 rounded-ui border border-red-200 bg-red-50 p-5 dark:border-red-900 dark:bg-red-950/40">
      <div>
        <p class="font-medium text-red-800 dark:text-red-300">
          โหลดข้อมูลจาก API ไม่สำเร็จ
        </p>
        <p class="text-sm text-red-700/80 dark:text-red-300/80">
          ตรวจสอบการเชื่อมต่ออินเทอร์เน็ต แล้วลองอีกครั้ง
        </p>
      </div>
      <BaseButton variant="primary" @click="refresh()">
        ลองใหม่
      </BaseButton>
    </div>

    <!-- empty after filtering -->
    <div v-else-if="!filteredLines.length" class="rounded-ui bg-white px-6 py-14 text-center shadow-sm ring-1 ring-zinc-900/5 dark:bg-zinc-900 dark:ring-white/10">
      <p class="font-medium">
        ไม่พบรายการที่ตรงกับเงื่อนไข
      </p>
      <p class="mx-auto mt-1 max-w-prose text-sm text-zinc-500">
        ลองขยายช่วงวันที่หรือช่วงราคา พิมพ์เลขออเดอร์ให้สั้นลง หรือเลือกเกรดเพิ่ม
      </p>
      <BaseButton v-if="activeFilterCount" class="mt-4" @click="resetFilter">
        ล้างตัวกรองทั้งหมด
      </BaseButton>
    </div>

    <template v-else>
      <section aria-labelledby="stock-table-heading" class="flex flex-col gap-3">
        <h2 id="stock-table-heading" class="font-semibold tabular-nums">
          ทั้งหมด {{ totalRows }} สินค้า
          <span class="font-normal text-zinc-500">ใน {{ stockSummary.categories.length }} หมวดหมู่</span>
        </h2>
        <StockSummaryTable
          :groups="pageGroups"
          :grades="visibleGrades"
          :row-offset="(currentPage - 1) * pageSize"
        >
          <template #footer>
            <BasePagination v-model:page="currentPage" v-model:page-size="pageSize" :total-items="totalRows" item-label="สินค้า" />
          </template>
        </StockSummaryTable>
      </section>

      <StockTotalsOverview :totals="stockSummary.grandTotal" />
      <p class="text-xs text-zinc-500">
        ราคา = ช่วงราคาต่ำสุด – สูงสุด (บาท/กก.) ของรายการที่ตรงเงื่อนไข · ยอดรวมใช้ค่า total ที่บันทึกในแต่ละออเดอร์
        · แถว "รวมหมวด" แสดงยอดรวมทั้งหมวด · เมื่อเลือกเกรด ตัวเลขทั้งหมดจะคำนวณเฉพาะเกรดนั้น
      </p>
    </template>
  </div>
</template>
