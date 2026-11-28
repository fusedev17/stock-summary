const thaiDateFormatter = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })
const thaiShortDateFormatter = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short', year: '2-digit' })

/** "2024-04-09" → "9 เม.ย. 2567" */
export function formatThaiDate(isoDate: string) {
  return thaiDateFormatter.format(new Date(`${isoDate}T00:00:00`))
}

/** "2024-05-07" → "7 พ.ค. 67" */
export function formatThaiShortDate(isoDate: string) {
  return thaiShortDateFormatter.format(new Date(`${isoDate}T00:00:00`))
}
