import { describe, expect, it } from 'vitest'
import { defaultRooms, stockRooms } from './rooms'

const itemsOf = (rooms: ReturnType<typeof defaultRooms>, id: string) => rooms.find((room) => room.id === id)!.items

describe('stockRooms', () => {
  it('adds new things to the room they belong in', () => {
    const rooms = stockRooms(defaultRooms(), [
      { name: 'Oat milk', category: 'dairy' },
      { name: 'Body wash', category: 'personal' },
      { name: 'Floss', category: 'personal' },
      { name: 'Sparkling water', category: 'drinks' },
      { name: 'Light bulbs', category: 'household' },
    ])
    expect(itemsOf(rooms, 'fridge')).toContain('Oat milk')
    expect(itemsOf(rooms, 'pantry')).toContain('Sparkling water')
    expect(itemsOf(rooms, 'cleaning')).toContain('Light bulbs')
    // Body wash is already a Bathroom starter item: only Floss is new.
    expect(itemsOf(rooms, 'bathroom').filter((name) => /body wash/i.test(name))).toHaveLength(1)
    expect(itemsOf(rooms, 'bathroom').at(-1)).toBe('Floss')
  })

  it('skips anything already in any room, whatever the case', () => {
    const before = defaultRooms()
    // Paper towels are household but already live in the Kitchen room.
    const rooms = stockRooms(before, [
      { name: 'paper towels', category: 'household' },
      { name: 'MILK', category: 'dairy' },
    ])
    expect(rooms).toBe(before)
  })

  it('adds a name once even if bought twice, and never from "Other"', () => {
    const rooms = stockRooms(defaultRooms(), [
      { name: 'Limes', category: 'produce' },
      { name: 'limes ', category: 'produce' },
      { name: 'Gift card', category: 'other' },
    ])
    expect(itemsOf(rooms, 'fridge').filter((name) => /limes/i.test(name))).toEqual(['Limes'])
    expect(rooms.flatMap((room) => room.items)).not.toContain('Gift card')
  })

  it("doesn't bring back something you removed", () => {
    const rooms = defaultRooms().map((room) => (room.id === 'fridge' ? { ...room, removed: ['limes'] } : room))
    expect(stockRooms(rooms, [{ name: 'Limes', category: 'produce' }])).toBe(rooms)
  })
})
