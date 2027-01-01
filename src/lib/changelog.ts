/**
 * What changed in each version, newest first. Add an entry (and bump the
 * version) with every change you ship: the app shows the new entries in a
 * "What's new" pop-up the first time it opens on the new build.
 */
export interface ChangelogEntry {
  version: string
  date: string
  notes: string[]
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: '1.13',
    date: '2026-12-31',
    notes: [
      'New things you buy on a trip join their room on the Home tab: fridge food to Fridge, shampoo to Bathroom, and so on. Things from your past trips have been added too.',
      'Each room item shows when you last bought it, so a quick walk-around tells you what\'s likely running low.',
      'Removed something from a room? Later trips won\'t put it back.',
    ],
  },
  {
    version: '1.12',
    date: '2026-12-29',
    notes: [
      'A cleaner List: your estimate shows big against your budget, with the item count beside it.',
      'The add box is one bar. Quantity, price and category appear once you start typing.',
      'Lighter item rows and category headings, names always start with a capital, and the page no longer stretches across wide screens.',
    ],
  },
  {
    version: '1.11',
    date: '2026-12-29',
    notes: [
      'Tidier list summary: Start shopping now sits under your budget line, full width.',
      'Home is calmer: shorter use-soon notes, a full-width Kitchen / Rooms / Refills switch, and refills that are due no longer show twice.',
      'Small fixes: Shop tells you how many items are waiting, and trips with nothing off-list say None.',
    ],
  },
  {
    version: '1.10',
    date: '2026-12-29',
    notes: [
      'History shows what you\'ve spent this month, your average trip and how often you stayed on budget.',
      'A small chart shows your spending for each of the last six months.',
    ],
  },
  {
    version: '1.9',
    date: '2026-12-29',
    notes: [
      'Adding something that\'s already on your list adds to its quantity instead of making a second row. The add box tells you first.',
      'The Stores card in Settings is tidier: one row per store with its trips. Tap one to rename it, see its path, reset it or delete it.',
    ],
  },
  {
    version: '1.8',
    date: '2026-12-29',
    notes: [
      'Delete a trip from History (open it, then Delete this trip). The prices you paid stay remembered.',
      'Settings has a red Erase all data button to start fresh. Your theme and accent stay.',
    ],
  },
  {
    version: '1.7',
    date: '2026-12-29',
    notes: [
      'Add several items at once: type "milk, eggs x2, 3 avocados" and tap +.',
      'Your list shows how much of your budget it will use before you go.',
      'Deleted an item by mistake? Tap Undo.',
      'Add a note to an item, like a brand or size. It shows on the list and while shopping.',
    ],
  },
  {
    version: '1.6',
    date: '2026-12-28',
    notes: [
      'When a new version is ready, a bar at the bottom says so with a Refresh button, instead of the app reloading by itself.',
    ],
  },
  {
    version: '1.5',
    date: '2026-12-28',
    notes: [
      'A "What\'s new" pop-up like this one after each update, so you know the refresh worked.',
      'Settings shows which version you\'re on.',
    ],
  },
  {
    version: '1.4',
    date: '2026-12-28',
    notes: [
      'The store picker stays short: your 3 most recent stores, and "Other" to search the rest or add a new one.',
      'Updates now switch on right away instead of waiting for every tab to close.',
    ],
  },
  {
    version: '1.3',
    date: '2026-12-28',
    notes: [
      'New Home tab: what\'s in the kitchen with "use soon" flags, a food waste tally, room check-ins and refills for your regulars.',
      'Adding something to the list tells you if you already have some at home.',
    ],
  },
  {
    version: '1.2',
    date: '2026-12-28',
    notes: [
      'Arrange is now Store path: a numbered route from the entrance to the checkout.',
      'Pick a saved store or add a new one from the store path before you start shopping.',
    ],
  },
  {
    version: '1.1',
    date: '2026-12-27',
    notes: [
      'Starting a trip asks which store you\'re at, and each store keeps its own aisle order.',
      'Your list fills in the last price you paid, and the price prompt compares it with last time.',
    ],
  },
]

export const APP_VERSION = CHANGELOG[0].version

/** Compares "1.10" and "1.9" as numbers, part by part. Negative when a is older. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map(Number)
  const pb = b.split('.').map(Number)
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0)
    if (diff !== 0) return diff
  }
  return 0
}

/**
 * The entries to show after an update. seen is the version this device last
 * ran: null means it never recorded one, which is either a brand-new user
 * (nothing to announce) or someone updating from before this feature (show
 * the latest entry). Shows at most three so the pop-up stays short.
 */
export function entriesSince(seen: string | null, returningUser: boolean, changelog = CHANGELOG): ChangelogEntry[] {
  if (seen === null) return returningUser ? changelog.slice(0, 1) : []
  return changelog.filter((entry) => compareVersions(entry.version, seen) > 0).slice(0, 3)
}
