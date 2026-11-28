<script setup lang="ts">
import { GRADES } from '#shared/types/stock'
import type { Grade, OrderIdMatchMode } from '#shared/types/stock'

const categoryStore = useCategoryStore()
const { categories, categoryById } = storeToRefs(categoryStore)
const { filter, activeFilterCount, isDateRangeInvalid, isPriceRangeInvalid, resetFilter } = useStockFilter()

const searchInputId = useId()

const orderIdMatchOptions = [
  { value: 'contains', label: 'มีคำนี้', placeholder: 'ค้นหาเลขออเดอร์ที่มีคำนี้ เช่น UNII202405' },
  { value: 'exact', label: 'ตรงทั้งหมด', placeholder: 'พิมพ์เลขออเดอร์เต็ม เช่น CUNIIPRO20240507100018' },
] satisfies { value: OrderIdMatchMode; label: string; placeholder: string }[]

const searchPlaceholder = computed(() =>
  orderIdMatchOptions.find(option => option.value === filter.value.orderIdMatch)!.placeholder,
)

const categoryOptions = computed(() =>
  categories.value.map(category => ({
    value: category.categoryId,
    label: `${category.categoryId} · ${category.categoryName}`,
  })),
)

const subCategoryOptions = computed(() =>
  (categoryById.value.get(filter.value.categoryId)?.subCategories ?? []).map(sub => ({
    value: sub.subCategoryId,
    label: `${sub.subCategoryId} · ${sub.subCategoryName}`,
  })),
)

// Number inputs emit '' when cleared; the filter stores that as null (= no bound).
function toPriceBound(value: string | number | null | undefined) {
  return value === '' || value === null || value === undefined ? null : Number(value)
}
const priceMinModel = computed({
  get: () => filter.value.priceMin,
  set: value => (filter.value.priceMin = toPriceBound(value)),
})
const priceMaxModel = computed({
  get: () => filter.value.priceMax,
  set: value => (filter.value.priceMax = toPriceBound(value)),
})

// Rebuilding from GRADES keeps the selection in A→D order no matter the click order.
function toggleGrade(grade: Grade) {
  const selected = filter.value.grades
  filter.value.grades = selected.includes(grade)
    ? selected.filter(g => g !== grade)
    : GRADES.filter(g => g === grade || selected.includes(g))
}

// A sub-category only belongs to one category, so clear it when the category changes.
watch(() => filter.value.categoryId, () => {
  filter.value.subCategoryId = ''
})
</script>

<template>
  <section aria-label="เงื่อนไขการค้นหา" class="rounded-ui bg-white p-5 shadow-sm ring-1 ring-zinc-900/5 md:p-6 dark:bg-zinc-900 dark:ring-white/10">
    <div class="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
      <!-- วันที่ orderFinishedDate (from–to) -->
      <div>
        <BaseInput v-model="filter.dateFrom" label="วันที่ปิดออเดอร์ ตั้งแต่" type="date" :max="filter.dateTo || undefined" />
        <p v-if="isDateRangeInvalid" class="mt-1 text-xs text-red-600 dark:text-red-400">
          วันที่เริ่มต้องไม่เกินวันที่สิ้นสุด
        </p>
      </div>
      <BaseInput v-model="filter.dateTo" label="ถึงวันที่" type="date" :min="filter.dateFrom || undefined" />

      <!-- categoryId → subCategoryId -->
      <BaseSelect v-model="filter.categoryId" label="หมวดหมู่" placeholder="ทั้งหมด" :options="categoryOptions" />
      <BaseSelect
        v-model="filter.subCategoryId"
        label="หมวดหมู่ย่อย (สินค้า)"
        :placeholder="filter.categoryId ? 'ทั้งหมดในหมวดนี้' : 'เลือกหมวดหมู่ก่อน'"
        :options="subCategoryOptions"
        :disabled="!filter.categoryId"
      />

      <!-- ช่วงราคา -->
      <div>
        <BaseInput v-model="priceMinModel" label="ราคาเริ่มต้น (บาท/กก.)" type="number" min="0" step="any" inputmode="decimal" placeholder="0.00" />
        <p v-if="isPriceRangeInvalid" class="mt-1 text-xs text-red-600 dark:text-red-400">
          ราคาเริ่มต้นต้องไม่เกินราคาสุดท้าย
        </p>
      </div>
      <BaseInput v-model="priceMaxModel" label="ราคาสุดท้าย (บาท/กก.)" type="number" min="0" step="any" inputmode="decimal" placeholder="ไม่จำกัด" />

      <!-- เกรด -->
      <fieldset class="flex min-w-0 flex-col gap-1">
        <legend class="mb-1 text-sm font-medium text-zinc-600 dark:text-zinc-400">
          เกรด <span class="font-normal text-zinc-400">(ไม่เลือก = ทั้งหมด)</span>
        </legend>
        <div class="flex h-10 items-center gap-1.5">
          <button
            v-for="grade in GRADES"
            :key="grade"
            type="button"
            :aria-pressed="filter.grades.includes(grade)"
            class="h-8 flex-1 rounded-full border text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600/40"
            :class="filter.grades.includes(grade)
              ? 'border-primary-600 bg-primary-600 text-white'
              : 'border-zinc-300 text-zinc-600 hover:border-primary-300 hover:text-primary-700 dark:border-zinc-700 dark:text-zinc-300'"
            @click="toggleGrade(grade)"
          >
            {{ grade }}
          </button>
        </div>
      </fieldset>
    </div>

    <!-- orderId search + reset -->
    <div class="mt-6 flex flex-col gap-3 sm:flex-row sm:items-start">
      <div
        role="radiogroup"
        aria-label="รูปแบบการค้นหาเลขออเดอร์"
        class="flex h-12 shrink-0 items-center gap-1 rounded-ui border border-zinc-300 p-1 dark:border-zinc-700"
      >
        <button
          v-for="option in orderIdMatchOptions"
          :key="option.value"
          type="button"
          role="radio"
          :aria-checked="filter.orderIdMatch === option.value"
          class="h-full flex-1 whitespace-nowrap rounded-[calc(var(--radius-ui)-4px)] px-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600/40"
          :class="filter.orderIdMatch === option.value
            ? 'bg-primary-600 text-white'
            : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'"
          @click="filter.orderIdMatch = option.value"
        >
          {{ option.label }}
        </button>
      </div>
      <div class="flex-1">
        <label :for="searchInputId" class="sr-only">ค้นหาเลขออเดอร์ (orderId)</label>
        <div class="flex h-12 items-center gap-2 rounded-ui border border-zinc-300 bg-white px-4 transition-colors duration-150 focus-within:border-primary-600 focus-within:ring-2 focus-within:ring-primary-600/20 dark:border-zinc-700 dark:bg-zinc-900">
          <input
            :id="searchInputId"
            v-model="filter.orderId"
            type="search"
            autocomplete="off"
            spellcheck="false"
            class="h-full w-full min-w-0 bg-transparent text-[15px] placeholder:text-zinc-400 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            :placeholder="searchPlaceholder"
          >
          <button
            v-if="filter.orderId"
            type="button"
            class="rounded p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600/40 dark:hover:bg-zinc-800"
            aria-label="ล้างคำค้นหาเลขออเดอร์"
            @click="filter.orderId = ''"
          >
            <BaseIcon name="x" />
          </button>
          <BaseIcon name="search" class="size-5 text-zinc-400" />
        </div>
      </div>
      <BaseButton variant="primary" class="h-12 px-5" :disabled="!activeFilterCount" @click="resetFilter">
        <BaseIcon name="rotate-ccw" />
        ล้างตัวกรอง
        <span v-if="activeFilterCount" class="rounded-full bg-white/20 px-1.5 text-xs tabular-nums">{{ activeFilterCount }}</span>
      </BaseButton>
    </div>
  </section>
</template>
