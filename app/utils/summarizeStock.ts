import type { Category, SubCategory } from '#shared/types/category'
import { GRADES } from '#shared/types/stock'
import type { OrderLine, SideSummary, StockLine, StockSummary, StockTotals } from '#shared/types/stock'

function createEmptySide(): SideSummary {
  return {
    quantity: 0,
    amount: 0,
    priceMin: null,
    priceMax: null,
    quantityByGrade: { A: 0, B: 0, C: 0, D: 0 },
    orderIds: [],
    orders: [],
  }
}

function addLineToSide(side: SideSummary, line: StockLine) {
  side.quantity += line.quantity
  side.amount += line.amount
  side.quantityByGrade[line.grade] += line.quantity
  side.priceMin = side.priceMin === null ? line.price : Math.min(side.priceMin, line.price)
  side.priceMax = side.priceMax === null ? line.price : Math.max(side.priceMax, line.price)
}

/** Merges grade lines that share an orderId into one OrderLine (for the order table). */
function addLineToOrders(orderById: Map<string, OrderLine>, line: StockLine) {
  const order = orderById.get(line.orderId)
  if (!order) {
    orderById.set(line.orderId, {
      orderId: line.orderId,
      finishedDate: line.finishedDate,
      grades: [line.grade],
      weightKg: line.quantity,
      priceMin: line.price,
      priceMax: line.price,
      amount: line.amount,
    })
    return
  }
  order.weightKg += line.quantity
  order.amount += line.amount
  order.priceMin = Math.min(order.priceMin, line.price)
  order.priceMax = Math.max(order.priceMax, line.price)
  if (!order.grades.includes(line.grade)) order.grades.push(line.grade)
}

function finishOrders(side: SideSummary, orderById: Map<string, OrderLine>) {
  side.orders = [...orderById.values()].sort((a, b) => a.orderId.localeCompare(b.orderId))
  for (const order of side.orders) order.grades.sort((a, b) => GRADES.indexOf(a) - GRADES.indexOf(b))
  side.orderIds = side.orders.map(order => order.orderId)
}

/** Buy/sell/remaining totals for any set of lines: one product, a whole category, or everything. */
function summarizeLines(lines: StockLine[]): StockTotals {
  const buy = createEmptySide()
  const sell = createEmptySide()
  const buyOrderById = new Map<string, OrderLine>()
  const sellOrderById = new Map<string, OrderLine>()
  for (const line of lines) {
    const isBuy = line.side === 'buy'
    addLineToSide(isBuy ? buy : sell, line)
    addLineToOrders(isBuy ? buyOrderById : sellOrderById, line)
  }
  finishOrders(buy, buyOrderById)
  finishOrders(sell, sellOrderById)
  return {
    buy,
    sell,
    remainingQuantity: buy.quantity - sell.quantity,
    remainingAmount: buy.amount - sell.amount,
  }
}

function groupBy<T>(items: T[], getKey: (item: T) => string) {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const key = getKey(item)
    const group = groups.get(key)
    if (group) group.push(item)
    else groups.set(key, [item])
  }
  return groups
}

/**
 * Category → SubCategory summary with per-category subtotals and a grand total.
 * remaining = buy − sell, for both kg and baht.
 * If an id is missing from the product list, a placeholder name ("หมวด X" / "สินค้า X") is shown.
 */
export function summarizeStock(
  lines: StockLine[],
  categoryById: Map<string, Category>,
  subCategoryById: Map<string, SubCategory>,
): StockSummary {
  const categories = [...groupBy(lines, line => line.categoryId)]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([categoryId, categoryLines]) => ({
      categoryId,
      categoryName: categoryById.get(categoryId)?.categoryName ?? `หมวด ${categoryId}`,
      subCategories: [...groupBy(categoryLines, line => line.subCategoryId)]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([subCategoryId, subLines]) => ({
          subCategoryId,
          subCategoryName: subCategoryById.get(subCategoryId)?.subCategoryName ?? `สินค้า ${subCategoryId}`,
          ...summarizeLines(subLines),
        })),
      totals: summarizeLines(categoryLines),
    }))

  return { categories, grandTotal: summarizeLines(lines) }
}
