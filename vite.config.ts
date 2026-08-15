import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    // Avoid Vite's inline module-preload polyfill so CSP can keep script-src 'self'.
    modulePreload: { polyfill: false },
  },
})
