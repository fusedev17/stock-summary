import type { OrderIdMatchMode, StockFilter, StockLine } from '#shared/types/stock'

export function createEmptyStockFilter(): StockFilter {
  return {
    dateFrom: '',
    dateTo: '',
    categoryId: '',
    subCategoryId: '',
    orderId: '',
    orderIdMatch: 'contains',
    priceMin: null,
    priceMax: null,
    grades: [],
  }
}

function matchesOrderId(orderId: string, keyword: string, mode: OrderIdMatchMode) {
  const query = keyword.trim().toUpperCase()
  if (!query) return true
  const value = orderId.toUpperCase()
  return mode === 'exact' ? value === query : value.includes(query)
}

/**
 * All conditions are AND-ed. Works per grade line, so a grade filter also narrows every sum.
 * Dates are YYYY-MM-DD strings, so plain string comparison is enough.
 */
export function filterStockLines(lines: StockLine[], filter: StockFilter): StockLine[] {
  return lines.filter(line =>
    (!filter.dateFrom || line.finishedDate >= filter.dateFrom)
    && (!filter.dateTo || line.finishedDate <= filter.dateTo)
    && (!filter.categoryId || line.categoryId === filter.categoryId)
    && (!filter.subCategoryId || line.subCategoryId === filter.subCategoryId)
    && matchesOrderId(line.orderId, filter.orderId, filter.orderIdMatch)
    && (filter.priceMin === null || line.price >= filter.priceMin)
    && (filter.priceMax === null || line.price <= filter.priceMax)
    && (filter.grades.length === 0 || filter.grades.includes(line.grade)),
  )
}
