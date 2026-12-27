/** All money is stored and calculated as integer cents. Format only for display. */
export type Cents = number

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function formatCents(cents: Cents): string {
  return usd.format(cents / 100)
}

/**
 * Cash-register style entry: the typed digits are cents, so "349" is $3.49.
 * Anything that isn't a digit is ignored, which makes it safe to feed the
 * formatted value back in.
 */
export function digitsToCents(input: string): Cents {
  const digits = input.replace(/\D/g, '').replace(/^0+/, '').slice(0, 9)
  return digits === '' ? 0 : Number(digits)
}
