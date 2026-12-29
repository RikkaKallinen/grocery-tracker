import { useEffect, useRef } from 'react'
import { Brand } from './components/layout/Brand'
import { Nav } from './components/layout/Nav'
import { UpdateBar } from './components/layout/UpdateBar'
import { WhatsNew } from './components/layout/WhatsNew'
import { applyAppearance } from './lib/appearance'
import { HistoryPage } from './pages/HistoryPage'
import { HomePage } from './pages/HomePage'
import { ListPage } from './pages/ListPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { SettingsPage } from './pages/SettingsPage'
import { ShopPage } from './pages/ShopPage'
import { TripPage } from './pages/TripPage'
import { usePath } from './router'
import { useApp } from './state/context'

function Page({ path }: { path: string }) {
  if (path === '/') return <ListPage />
  if (path === '/home') return <HomePage />
  if (path === '/shop') return <ShopPage />
  if (path === '/history') return <HistoryPage />
  if (path.startsWith('/history/')) return <TripPage tripId={decodeURIComponent(path.slice('/history/'.length))} />
  if (path === '/settings') return <SettingsPage />
  return <NotFoundPage />
}

const TITLES: Record<string, string> = { '/': 'List', '/home': 'Home', '/shop': 'Shop', '/history': 'History', '/settings': 'Settings' }

export default function App() {
  const path = usePath()
  const { state } = useApp()
  const { accent, theme } = state.settings

  const mainRef = useRef<HTMLElement>(null)
  const firstRender = useRef(true)

  useEffect(() => applyAppearance({ accent, theme }), [accent, theme])

  // After navigating, move focus to the new page so keyboard and screen reader users start at the top.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    mainRef.current?.focus({ preventScroll: true })
  }, [path])

  // A page title per route, so screen readers and browser history say where you are.
  useEffect(() => {
    const page = TITLES[path] ?? (path.startsWith('/history/') ? 'Trip summary' : 'Not found')
    document.title = `${page} · Grocery Tracker`
  }, [path])

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <aside className="sidebar">
        <Brand />
        <Nav path={path} tripActive={state.activeTrip !== null} />
      </aside>
      <main className="main" id="main" tabIndex={-1} ref={mainRef}>
        <Page path={path} />
      </main>
      <UpdateBar />
      <WhatsNew />
    </div>
  )
}
