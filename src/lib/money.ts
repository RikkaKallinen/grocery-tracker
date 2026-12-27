/** All money is stored and calculated as integer cents. Format only for display. */
export type Cents = number

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function formatCents(cents: Cents): string {
  return usd.format(cents / 100)
}
