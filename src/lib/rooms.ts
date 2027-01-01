import type { Category } from './categories'
import { normalizeName } from './names'
import type { Room } from '../types'

/** Starter checklists for a walk around the house before a trip. Editable per room. */
const DEFAULT_ROOMS: { id: string; name: string; items: string[] }[] = [
  { id: 'fridge', name: 'Fridge', items: ['Milk', 'Eggs', 'Butter', 'Cheese', 'Yogurt', 'Condiments'] },
  { id: 'pantry', name: 'Pantry', items: ['Bread', 'Rice', 'Pasta', 'Cereal', 'Coffee', 'Cooking oil', 'Snacks'] },
  { id: 'kitchen', name: 'Kitchen', items: ['Dish soap', 'Paper towels', 'Trash bags', 'Sponges', 'Foil', 'Zip bags'] },
  { id: 'bathroom', name: 'Bathroom', items: ['Toilet paper', 'Toothpaste', 'Shampoo', 'Body wash', 'Hand soap', 'Tissues'] },
  { id: 'cleaning', name: 'Cleaning & laundry', items: ['Laundry detergent', 'All-purpose cleaner', 'Dishwasher pods'] },
]

export function defaultRooms(): Room[] {
  return DEFAULT_ROOMS.map((room) => ({ ...room, items: [...room.items], lastCheckedAt: null }))
}

/** Which starter room each store section's things usually live in. "Other" has no home. */
export const ROOM_FOR_CATEGORY: Partial<Record<Category, string>> = {
  produce: 'fridge',
  meat: 'fridge',
  dairy: 'fridge',
  deli: 'fridge',
  frozen: 'fridge',
  bakery: 'pantry',
  canned: 'pantry',
  pantry: 'pantry',
  snacks: 'pantry',
  drinks: 'pantry',
  household: 'cleaning',
  personal: 'bathroom',
}

/**
 * After a trip: add anything bought that no room lists yet to the room it
 * belongs in, so the checklists grow to match what you actually buy. Skips
 * names already in any room and names you removed from a room yourself.
 */
export function stockRooms(rooms: Room[], bought: { name: string; category: Category }[]): Room[] {
  const known = new Set(rooms.flatMap((room) => [...room.items.map(normalizeName), ...(room.removed ?? [])]))
  const additions = new Map<string, string[]>()
  for (const item of bought) {
    const key = normalizeName(item.name)
    const roomId = ROOM_FOR_CATEGORY[item.category]
    if (!key || !roomId || known.has(key) || !rooms.some((room) => room.id === roomId)) continue
    known.add(key)
    additions.set(roomId, [...(additions.get(roomId) ?? []), item.name.trim()])
  }
  if (additions.size === 0) return rooms
  return rooms.map((room) => (additions.has(room.id) ? { ...room, items: [...room.items, ...additions.get(room.id)!] } : room))
}
