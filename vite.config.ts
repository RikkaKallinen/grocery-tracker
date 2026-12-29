/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    // Generates the web app manifest and a service worker that precaches the
    // built app, so it installs to the home screen and works offline in the store.
    VitePWA({
      registerType: 'autoUpdate',
      // Registered in main.tsx so the app can check for updates when reopened.
      injectRegister: false,
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Grocery Tracker',
        short_name: 'Groceries',
        description: 'Grocery list with live budget tracking while you shop.',
        theme_color: '#0f1117',
        background_color: '#0f1117',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Take over as soon as a new build is downloaded. Without these the new
        // service worker waits until every tab is closed, so reloads keep showing
        // the old build (vite-plugin-pwa 2 no longer turns them on for autoUpdate).
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // Client-side routes like /history/abc load index.html when offline.
        navigateFallback: '/index.html',
      },
    }),
  ],
  test: {
    // Budget/money logic is pure functions, so the default Node environment is enough.
    include: ['src/**/*.test.ts'],
  },
})
