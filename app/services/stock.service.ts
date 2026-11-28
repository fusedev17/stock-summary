import { GRADES } from '#shared/types/stock'
import type { Grade, StockLine, TransactionSide } from '#shared/types/stock'

// Raw API shape: order → product (category/subCategory) → grade lines.
// Flattened into StockLine[] below so the rest of the app never deals with nesting.
interface RawGradeLine {
  grade: string
  price: number
  /** Sent as a string by the API */
  quantity: string
  total: number
}

interface RawOrderItem {
  categoryID: string
  subCategoryID: string
  requestList: RawGradeLine[]
}

interface RawOrder {
  orderId: string
  orderFinishedDate: string
  orderFinishedTime: string
  requestList: RawOrderItem[]
}

interface RawTransactionResponse {
  buyTransaction: RawOrder[]
  sellTransaction: RawOrder[]
}

function isGrade(value: string): value is Grade {
  return (GRADES as readonly string[]).includes(value)
}

// Every product carries all four grade slots; unused ones have quantity "0" and are dropped here.
function toStockLines(orders: RawOrder[], side: TransactionSide): StockLine[] {
  return orders.flatMap(order =>
    order.requestList.flatMap(item =>
      item.requestList.flatMap((gradeLine) => {
        const quantity = Number(gradeLine.quantity)
        if (!isGrade(gradeLine.grade) || !(quantity > 0)) return []
        return [{
          side,
          orderId: order.orderId,
          finishedDate: order.orderFinishedDate,
          finishedTime: order.orderFinishedTime,
          categoryId: item.categoryID,
          subCategoryId: item.subCategoryID,
          grade: gradeLine.grade,
          price: gradeLine.price,
          quantity,
          amount: gradeLine.total,
        }]
      }),
    ),
  )
}

export function useStockService() {
  const { $api } = useNuxtApp()

  return {
    async listLines(): Promise<StockLine[]> {
      const response = await $api<RawTransactionResponse>('/Stock/query-transaction-demo')
      return [
        ...toStockLines(response.buyTransaction ?? [], 'buy'),
        ...toStockLines(response.sellTransaction ?? [], 'sell'),
      ]
    },
  }
}
