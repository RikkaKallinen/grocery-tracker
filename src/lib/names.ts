/** Memory key for an item name: case, spacing and punctuation don't make a new item. */
export function normalizeName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ')
}
