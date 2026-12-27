import type { AppData, Settings } from './types'

/**
 * The only module that touches localStorage, so a backend can replace it later.
 * Bump STORAGE_VERSION and add a step to migrate() when the shape of AppData changes.
 */
export const STORAGE_VERSION = 1
export const STORAGE_KEY = 'grocery-tracker'

export const DEFAULT_SETTINGS: Settings = {
  defaultBudgetCents: 10000,
  warningThresholdCents: 2000,
  taxEnabled: false,
  taxRatePercent: 0,
  accent: 'green',
  theme: 'system',
}

export function emptyData(): AppData {
  return {
    version: STORAGE_VERSION,
    list: [],
    activeTrip: null,
    history: [],
    memory: {},
    lastBudgetCents: null,
    settings: { ...DEFAULT_SETTINGS },
  }
}

/** Turns whatever was stored (possibly an older version) into the current shape. */
export function migrate(raw: unknown): AppData {
  if (typeof raw !== 'object' || raw === null || !('version' in raw)) return emptyData()
  const stored = raw as Partial<AppData> & { version: number }
  if (stored.version !== STORAGE_VERSION) return emptyData()
  const base = emptyData()
  return {
    ...base,
    ...stored,
    version: STORAGE_VERSION,
    settings: { ...base.settings, ...stored.settings },
  }
}

export function loadData(): AppData {
  try {
    const json = localStorage.getItem(STORAGE_KEY)
    return json ? migrate(JSON.parse(json)) : emptyData()
  } catch {
    return emptyData()
  }
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Storage full or blocked (e.g. private mode). The app keeps working in memory.
  }
}
