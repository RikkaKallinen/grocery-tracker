export interface QuickItem {
  name: string
  quantity: number
}

/**
 * Splits "milk, eggs x2, 3 avocados" into separate items. Commas, semicolons
 * and new lines separate items. In a multi-item entry, a leading "3 " or a
 * trailing "x2"/"×2" sets the quantity. A single item is left as typed (its
 * quantity has its own stepper, and names like "7 Up" stay intact).
 */
export function parseQuickAdd(text: string): QuickItem[] {
  const parts = text
    .split(/[,;\n]/)
    .map((part) => part.trim().replace(/\s+/g, ' '))
    .filter(Boolean)
  if (parts.length < 2) return parts.map((name) => ({ name, quantity: 1 }))

  return parts.map((part) => {
    const trailing = part.match(/^(.*\S)\s*[x×]\s*(\d{1,2})$/i)
    if (trailing && Number(trailing[2]) > 0) return { name: trailing[1], quantity: Number(trailing[2]) }
    const leading = part.match(/^(\d{1,2})\s+(.+)$/)
    if (leading && Number(leading[1]) > 0) return { name: leading[2], quantity: Number(leading[1]) }
    return { name: part, quantity: 1 }
  })
}
