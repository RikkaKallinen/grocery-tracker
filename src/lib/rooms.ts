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
