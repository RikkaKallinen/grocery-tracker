/**
 * A tiny store for "a new build is installed and waiting for a refresh".
 * main.tsx flips it from the service worker; UpdateBar reads it.
 */
let ready = false
const listeners = new Set<() => void>()

export function markUpdateReady(): void {
  ready = true
  for (const listener of listeners) listener()
}

export function subscribeToUpdates(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function isUpdateReady(): boolean {
  return ready
}
