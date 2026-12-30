import { useState } from 'react'
import { KitchenView } from '../components/home/KitchenView'
import { RefillsView } from '../components/home/RefillsView'
import { RoomsView } from '../components/home/RoomsView'
import { ChipGroup } from '../components/ui/ChipGroup'
import { useNow } from '../hooks/useNow'
import { formatCents } from '../lib/money'
import { pantryStatus, wasteSummary } from '../lib/pantry'
import { useApp } from '../state/context'
import { isDueRefill, refillSuggestions } from '../state/selectors'

const VIEWS = [
  { value: 'kitchen', label: 'Kitchen' },
  { value: 'rooms', label: 'Rooms' },
  { value: 'refills', label: 'Refills' },
] as const

type View = (typeof VIEWS)[number]['value']

/** Before the list: what needs using up, what's running low around the house, and what's due again. */
export function HomePage() {
  const { state } = useApp()
  const [view, setView] = useState<View>('kitchen')
  // One shared "now", so every view agrees on what "3 days ago" means.
  const now = useNow()
  const useSoon = state.pantry.filter((item) => pantryStatus(item, now).freshness !== 'fresh').length
  const due = refillSuggestions(state, now).filter(isDueRefill).length
  const waste = wasteSummary(state.pantryLog, now)

  return (
    <>
      <header className="page-header">
        <p className="label">Around the house</p>
        <h1>Home</h1>
      </header>

      <section className="accent-panel stats home-stats" aria-label="Home summary">
        <button type="button" className="stat stat-button" onClick={() => setView('kitchen')}>
          <span className="label">Use soon</span>
          <span className="big-number">{useSoon}</span>
        </button>
        <button type="button" className="stat stat-button" onClick={() => setView('refills')}>
          <span className="label">Refills due</span>
          <span className="big-number">{due}</span>
        </button>
        <button type="button" className="stat stat-button" onClick={() => setView('kitchen')}>
          <span className="label">Tossed</span>
          <span className="big-number">{waste.tossedCents > 0 ? formatCents(waste.tossedCents) : waste.tossed}</span>
          <span className="stat-note">this month</span>
        </button>
      </section>

      <div className="section-bar home-switch">
        <h2 className="visually-hidden">{VIEWS.find((entry) => entry.value === view)?.label}</h2>
        <ChipGroup label="Home view" options={VIEWS} value={view} onChange={setView} variant="segmented" />
      </div>

      {view === 'kitchen' && <KitchenView now={now} />}
      {view === 'rooms' && <RoomsView now={now} />}
      {view === 'refills' && <RefillsView now={now} />}
    </>
  )
}
