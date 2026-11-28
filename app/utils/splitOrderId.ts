export interface OrderIdSegment {
  text: string
  /** Part of the leading letter prefix (CUNIIPRO, UNII), shown muted */
  isPrefix: boolean
  /** Inside a case-insensitive match of the search query */
  isMatch: boolean
}

/**
 * "CUNIIPRO20240507100018" + "0507" →
 * [CUNIIPRO (prefix)] [2024] [0507 (match)] [100018]
 * Every occurrence of the query is marked; a match may cross the prefix boundary.
 */
export function splitOrderId(orderId: string, query: string): OrderIdSegment[] {
  const prefixLength = orderId.match(/^[A-Za-z]+/)?.[0].length ?? 0
  const matched = new Array<boolean>(orderId.length).fill(false)

  const needle = query.trim().toUpperCase()
  if (needle) {
    const haystack = orderId.toUpperCase()
    let start = haystack.indexOf(needle)
    while (start !== -1) {
      matched.fill(true, start, start + needle.length)
      start = haystack.indexOf(needle, start + needle.length)
    }
  }

  const segments: OrderIdSegment[] = []
  for (let index = 0; index < orderId.length; index++) {
    const isPrefix = index < prefixLength
    const isMatch = matched[index]!
    const last = segments.at(-1)
    if (last && last.isPrefix === isPrefix && last.isMatch === isMatch) last.text += orderId[index]
    else segments.push({ text: orderId[index]!, isPrefix, isMatch })
  }
  return segments
}
