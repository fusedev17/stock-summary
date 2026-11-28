export const GRADES = ['A', 'B', 'C', 'D'] as const
export type Grade = (typeof GRADES)[number]

export type TransactionSide = 'buy' | 'sell'

/** One grade of one product in one order: the smallest unit we filter and sum. */
export interface StockLine {
  side: TransactionSide
  orderId: string
  /** YYYY-MM-DD */
  finishedDate: string
  finishedTime: string
  categoryId: string
  subCategoryId: string
  grade: Grade
  /** บาท/กก. */
  price: number
  /** กก. */
  quantity: number
  /** บาท, taken from the API's `total` as recorded */
  amount: number
}

export type OrderIdMatchMode = 'contains' | 'exact'

export interface StockFilter {
  dateFrom: string
  dateTo: string
  categoryId: string
  subCategoryId: string
  /** Case-insensitive, matched according to orderIdMatch */
  orderId: string
  orderIdMatch: OrderIdMatchMode
  priceMin: number | null
  priceMax: number | null
  /** Empty = all grades */
  grades: Grade[]
}

/** One order on one side of one summary row; its grade lines merged into a single row. */
export interface OrderLine {
  orderId: string
  /** YYYY-MM-DD */
  finishedDate: string
  /** In GRADES order */
  grades: Grade[]
  weightKg: number
  /** บาท/กก. */
  priceMin: number
  priceMax: number
  /** บาท */
  amount: number
}

export interface SideSummary {
  quantity: number
  amount: number
  priceMin: number | null
  priceMax: number | null
  quantityByGrade: Record<Grade, number>
  orderIds: string[]
  /** Sorted by orderId, same order as orderIds */
  orders: OrderLine[]
}

export interface StockTotals {
  buy: SideSummary
  sell: SideSummary
  remainingQuantity: number
  remainingAmount: number
}

export interface SubCategorySummary extends StockTotals {
  subCategoryId: string
  subCategoryName: string
}

export interface CategorySummary {
  categoryId: string
  categoryName: string
  subCategories: SubCategorySummary[]
  totals: StockTotals
}

export interface StockSummary {
  categories: CategorySummary[]
  grandTotal: StockTotals
}
