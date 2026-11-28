const quantityFormatter = new Intl.NumberFormat('th-TH', { maximumFractionDigits: 2 })
const moneyFormatter = new Intl.NumberFormat('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** กก. — up to 2 decimals, no trailing zeros */
export function formatQuantity(value: number) {
  return quantityFormatter.format(value)
}

/** กก. — always 2 decimals, for columns that must line up */
export function formatQuantityFixed(value: number) {
  return moneyFormatter.format(value)
}

/** บาท — always 2 decimals */
export function formatMoney(value: number) {
  return moneyFormatter.format(value)
}

export function formatPriceRange(min: number | null, max: number | null) {
  if (min === null || max === null) return '–'
  return min === max ? formatMoney(min) : `${formatMoney(min)} – ${formatMoney(max)}`
}
