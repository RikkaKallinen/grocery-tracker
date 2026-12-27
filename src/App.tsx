import { useEffect } from 'react'
import { Brand } from './components/layout/Brand'
import { Nav } from './components/layout/Nav'
import { applyAppearance } from './lib/appearance'
import { HistoryPage } from './pages/HistoryPage'
import { ListPage } from './pages/ListPage'
import { PlaceholderPage } from './pages/PlaceholderPage'
import { ShopPage } from './pages/ShopPage'
import { TripPage } from './pages/TripPage'
import { usePath } from './router'
import { useApp } from './state/context'

function Page({ path }: { path: string }) {
  if (path === '/') return <ListPage />
  if (path === '/shop') return <ShopPage />
  if (path === '/history') return <HistoryPage />
  if (path.startsWith('/history/')) return <TripPage tripId={decodeURIComponent(path.slice('/history/'.length))} />
  if (path === '/settings') return <PlaceholderPage title="Settings" />
  return <PlaceholderPage title="Not found" />
}

export default function App() {
  const path = usePath()
  const { state } = useApp()
  const { accent, theme } = state.settings

  useEffect(() => applyAppearance({ accent, theme }), [accent, theme])

  return (
    <div className="app">
      <aside className="sidebar">
        <Brand />
        <Nav path={path} tripActive={state.activeTrip !== null} />
      </aside>
      <main className="main" id="main">
        <Page path={path} />
      </main>
    </div>
  )
}
