import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react()
  ],
  server: {
    proxy: {
      '/synergy-proxy': {
        target: 'https://testapi.synergytop.com',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/synergy-proxy/, '')
      },
      '/machadalo-proxy': {
        target: 'https://devapi.machadalo.com',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/machadalo-proxy/, '')
      }
    }
  }
})
