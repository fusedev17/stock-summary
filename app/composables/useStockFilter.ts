import type { StockFilter } from '#shared/types/stock'

/** Page-wide filter state, shared by every caller (page, filter panel, row detail) via useState. */
export function useStockFilter() {
  const filter = useState<StockFilter>('stock-filter', createEmptyStockFilter)

  // A from–to range counts as one filter. Shown as the badge on the reset button.
  const activeFilterCount = computed(() => {
    const current = filter.value
    return [
      current.dateFrom || current.dateTo,
      current.categoryId,
      current.subCategoryId,
      current.orderId.trim(),
      current.priceMin !== null || current.priceMax !== null,
      current.grades.length > 0,
    ].filter(Boolean).length
  })

  const isDateRangeInvalid = computed(() =>
    Boolean(filter.value.dateFrom && filter.value.dateTo && filter.value.dateFrom > filter.value.dateTo),
  )
  const isPriceRangeInvalid = computed(() =>
    filter.value.priceMin !== null && filter.value.priceMax !== null && filter.value.priceMin > filter.value.priceMax,
  )

  function resetFilter() {
    filter.value = createEmptyStockFilter()
  }

  return { filter, activeFilterCount, isDateRangeInvalid, isPriceRangeInvalid, resetFilter }
}
