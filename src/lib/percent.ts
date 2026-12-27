/** Parses a typed tax rate like "6.875" or "7%". Accepts 0–25 with up to 3 decimals. */
export function parseRate(input: string): number | null {
  const cleaned = input.replace(/[%\s]/g, '')
  if (!/^\d{1,2}(\.\d{0,3})?$/.test(cleaned)) return null
  const rate = Number(cleaned)
  return rate <= 25 ? rate : null
}
