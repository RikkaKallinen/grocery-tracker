import type { Cents } from './money'
import type { ListItem } from '../types'

/** Estimated cost of an item: per-unit estimate × quantity (0 if no estimate). */
export function estimateFor(item: Pick<ListItem, 'estimateCents' | 'quantity'>): Cents {
  return (item.estimateCents ?? 0) * item.quantity
}
