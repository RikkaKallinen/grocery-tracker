/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    // Budget/money logic is pure functions, so the default Node environment is enough.
    include: ['src/**/*.test.ts'],
  },
})
