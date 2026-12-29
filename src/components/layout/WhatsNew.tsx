import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import { APP_VERSION, entriesSince } from '../../lib/changelog'
import { hasSavedData, loadSeenVersion, saveSeenVersion } from '../../storage'
import { Dialog } from '../ui/Dialog'

/** Read once at startup, before the app saves anything, so a first visit stays quiet. */
const initialEntries = entriesSince(loadSeenVersion(), hasSavedData())

/**
 * After an update, says the app is on a new version and what changed, so you
 * can tell the refresh worked. Shows once per version.
 */
export function WhatsNew() {
  const [entries, setEntries] = useState(() => {
    if (initialEntries.length === 0) saveSeenVersion(APP_VERSION)
    return initialEntries
  })
  if (entries.length === 0) return null

  function close() {
    saveSeenVersion(APP_VERSION)
    setEntries([])
  }

  return (
    <Dialog title={`Updated to version ${APP_VERSION}`} onClose={close}>
      <div className="whats-new">
        <p className="whats-new-lead">
          <span className="icon-tile" aria-hidden="true">
            <Sparkles size={16} />
          </span>
          You're on the newest version. Here's what changed:
        </p>
        {entries.map((entry) => (
          <section key={entry.version} className="whats-new-entry" aria-label={`Version ${entry.version}`}>
            {entries.length > 1 && <h3 className="label">Version {entry.version}</h3>}
            <ul>
              {entry.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="dialog-actions">
        <span className="spacer" />
        <button type="button" className="button-primary" onClick={close} autoFocus>
          Got it
        </button>
      </div>
    </Dialog>
  )
}
