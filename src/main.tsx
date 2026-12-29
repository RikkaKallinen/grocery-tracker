import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-700.css'
import '@fontsource/space-grotesk/latin-500.css'
import '@fontsource/space-grotesk/latin-700.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/layout.css'
import './styles/components.css'
import './styles/shop.css'
import './styles/settings.css'
import './styles/categories.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { applyAppearance } from './lib/appearance'
import { AppProvider } from './state/AppContext'
import { loadData } from './storage'
import { registerSW } from 'virtual:pwa-register'
import { markUpdateReady } from './lib/updates'

// Set the saved accent/theme before the first paint so there's no flash of the default.
applyAppearance(loadData().settings)

// Keep the installed app current. A new service worker installs and takes over
// straight away (so updates never get stuck), then instead of reloading under
// your finger, the app shows a "new version ready · Refresh" bar. Installed apps
// are rarely closed, so also check for a new build each time the app comes back
// to the foreground.
registerSW({
  immediate: true,
  onNeedReload: markUpdateReady,
  onRegisteredSW(_url, registration) {
    if (!registration) return
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') void registration.update()
    })
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </StrictMode>,
)
