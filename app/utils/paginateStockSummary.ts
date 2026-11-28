import type { CategorySummary, StockSummary, SubCategorySummary } from '#shared/types/stock'

export interface StockSummaryPageGroup {
  category: CategorySummary
  subCategories: SubCategorySummary[]
  /** true when this category already started on a previous page */
  isContinued: boolean
}

/** Pages by product (sub-category) rows while keeping them grouped under their category. */
export function paginateStockSummary(summary: StockSummary, page: number, pageSize: number): StockSummaryPageGroup[] {
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const groups: StockSummaryPageGroup[] = []
  let rowIndex = 0

  for (const category of summary.categories) {
    const categoryStart = rowIndex
    rowIndex += category.subCategories.length
    if (rowIndex <= start || categoryStart >= end) continue

    groups.push({
      category,
      subCategories: category.subCategories.slice(Math.max(start - categoryStart, 0), end - categoryStart),
      isContinued: categoryStart < start,
    })
  }
  return groups
}

/** Total product rows across all categories, i.e. what the pagination counts. */
export function countSummaryRows(summary: StockSummary) {
  return summary.categories.reduce((count, category) => count + category.subCategories.length, 0)
}
