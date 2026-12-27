import { useId } from 'react'
import { AccentPicker } from '../components/settings/AccentPicker'
import { TaxSettings } from '../components/settings/TaxSettings'
import { CentsInput } from '../components/ui/CentsInput'
import { ChipGroup } from '../components/ui/ChipGroup'
import { DEFAULT_CATEGORY_ORDER, categoryLabel } from '../lib/categories'
import { useApp } from '../state/context'
import type { Settings } from '../types'

const THEME_OPTIONS = [
  { value: 'system', label: 'System' },
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
] as const

export function SettingsPage() {
  const { state, dispatch } = useApp()
  const { settings } = state
  const id = useId()
  const update = (patch: Partial<Settings>) => dispatch({ type: 'updateSettings', patch })

  return (
    <>
      <header className="page-header">
        <p className="label">Preferences</p>
        <h1>Settings</h1>
      </header>

      <section className="card settings-card" aria-labelledby={`${id}-budget`}>
        <h2 id={`${id}-budget`}>Budget</h2>
        <div className="settings-grid">
          <div className="field">
            <label htmlFor={`${id}-default`}>Default trip budget</label>
            <CentsInput
              id={`${id}-default`}
              value={settings.defaultBudgetCents}
              onChange={(value) => update({ defaultBudgetCents: value ?? 0 })}
            />
            <span className="field-hint">Used when you haven't started a trip before. After that, your last budget is suggested.</span>
          </div>
          <div className="field">
            <label htmlFor={`${id}-warn`}>Warn when this much is left</label>
            <CentsInput
              id={`${id}-warn`}
              value={settings.warningThresholdCents}
              onChange={(value) => update({ warningThresholdCents: value ?? 0 })}
            />
            <span className="field-hint">The totals bar turns yellow at this amount and red once you're over.</span>
          </div>
        </div>
      </section>

      <section className="card settings-card" aria-labelledby={`${id}-layout`}>
        <h2 id={`${id}-layout`}>Store layout</h2>
        <p className="field-hint">
          Sections are shown in this order. To change it, tap <strong>Arrange</strong> on your list and move sections
          to match the aisles.
        </p>
        <ol className="layout-order">
          {settings.categoryOrder.map((category) => (
            <li key={category}>{categoryLabel(category)}</li>
          ))}
        </ol>
        <button
          type="button"
          className="button-ghost layout-reset"
          disabled={settings.categoryOrder.join() === DEFAULT_CATEGORY_ORDER.join()}
          onClick={() => update({ categoryOrder: DEFAULT_CATEGORY_ORDER })}
        >
          Reset to default order
        </button>
      </section>

      <section className="card settings-card" aria-labelledby={`${id}-tax`}>
        <h2 id={`${id}-tax`}>Tax</h2>
        <TaxSettings enabled={settings.taxEnabled} ratePercent={settings.taxRatePercent} onChange={update} />
      </section>

      <section className="card settings-card" aria-labelledby={`${id}-look`}>
        <h2 id={`${id}-look`}>Appearance</h2>
        <div className="settings-group">
          <span className="field-label">Theme</span>
          <ChipGroup label="Theme" options={THEME_OPTIONS} value={settings.theme} onChange={(theme) => update({ theme })} />
        </div>
        <div className="settings-group">
          <span className="field-label">Accent</span>
          <AccentPicker value={settings.accent} onChange={(accent) => update({ accent })} />
        </div>
      </section>
    </>
  )
}
