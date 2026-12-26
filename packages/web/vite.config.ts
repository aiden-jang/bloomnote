import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { giftPreviews } from './scripts/giftPreviews'

export default defineConfig({
  plugins: [react(), giftPreviews()],
  server: {
    port: 32100,
    // Proxy /api to the Worker so the browser sees one origin in dev, the way production does
    // (a single Worker serving both the SPA and the API).
    proxy: {
      '/auth/': { target: 'http://localhost:32200', changeOrigin: true },
      '/api': { target: 'http://localhost:32200', changeOrigin: true },
    },
  },
})
