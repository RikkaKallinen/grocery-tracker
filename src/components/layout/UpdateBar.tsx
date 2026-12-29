import { RefreshCw } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { isUpdateReady, subscribeToUpdates } from '../../lib/updates'

/** Shown once a new version has downloaded: one tap reloads onto it, then "What's new" explains it. */
export function UpdateBar() {
  const ready = useSyncExternalStore(subscribeToUpdates, isUpdateReady)
  if (!ready) return null
  return (
    <div className="update-bar" role="status">
      <span>A new version of Grocery Tracker is ready.</span>
      <button type="button" className="button-primary" onClick={() => window.location.reload()}>
        <RefreshCw size={16} aria-hidden="true" /> Refresh
      </button>
    </div>
  )
}
