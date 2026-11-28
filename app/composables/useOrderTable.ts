import type { MaybeRefOrGetter } from 'vue'
import type { OrderLine } from '#shared/types/stock'

export type OrderSortKey = 'date' | 'weight' | 'orderId'
export type SortDirection = 'asc' | 'desc'

const SEARCH_DEBOUNCE_MS = 150

const compareByKey = {
  date: (a, b) => a.finishedDate.localeCompare(b.finishedDate) || a.orderId.localeCompare(b.orderId),
  weight: (a, b) => a.weightKg - b.weightKg || a.orderId.localeCompare(b.orderId),
  orderId: (a, b) => a.orderId.localeCompare(b.orderId),
} satisfies Record<OrderSortKey, (a: OrderLine, b: OrderLine) => number>

/** Search (contains, debounced), sort and totals for one side's order table. */
export function useOrderTable(orders: MaybeRefOrGetter<OrderLine[]>, initialQuery: MaybeRefOrGetter<string | undefined>) {
  /** What the input shows, updated on every keystroke */
  const query = ref('')
  /** What the table filters by, trails `query` by SEARCH_DEBOUNCE_MS */
  const appliedQuery = ref('')
  const sortKey = ref<OrderSortKey>('date')
  const sortDirection = ref<SortDirection>('asc')

  const normalizedQuery = computed(() => appliedQuery.value.trim().toUpperCase())
  const hasQuery = computed(() => normalizedQuery.value !== '')

  const matchedOrders = computed(() => {
    const allOrders = toValue(orders)
    if (!hasQuery.value) return allOrders
    return allOrders.filter(order => order.orderId.toUpperCase().includes(normalizedQuery.value))
  })

  const visibleOrders = computed(() => {
    const direction = sortDirection.value === 'asc' ? 1 : -1
    const compare = compareByKey[sortKey.value]
    return [...matchedOrders.value].sort((a, b) => compare(a, b) * direction)
  })

  const visibleTotals = computed(() => visibleOrders.value.reduce(
    (totals, order) => ({ weightKg: totals.weightKg + order.weightKg, amount: totals.amount + order.amount }),
    { weightKg: 0, amount: 0 },
  ))

  /** Clicking the active key flips direction; a new key starts ascending. */
  function toggleSort(key: OrderSortKey) {
    if (sortKey.value === key) {
      sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
      return
    }
    sortKey.value = key
    sortDirection.value = 'asc'
  }

  function setQueryNow(value: string) {
    query.value = value
    appliedQuery.value = value
  }

  function clearQuery() {
    setQueryNow('')
  }

  let debounceTimer: ReturnType<typeof setTimeout> | undefined
  watch(query, (value) => {
    clearTimeout(debounceTimer)
    if (value === appliedQuery.value) return
    debounceTimer = setTimeout(() => (appliedQuery.value = value), SEARCH_DEBOUNCE_MS)
  })
  watch(() => toValue(initialQuery) ?? '', setQueryNow, { immediate: true })
  onScopeDispose(() => clearTimeout(debounceTimer))

  return {
    query,
    appliedQuery,
    hasQuery,
    sortKey,
    sortDirection,
    visibleOrders,
    visibleTotals,
    toggleSort,
    clearQuery,
  }
}
