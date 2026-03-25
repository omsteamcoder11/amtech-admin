import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        // Proxy /api calls to the backend so you avoid CORS issues in dev
        '/api': {
          target: env.VITE_API_URL?.replace('/api', '') || 'http://localhost:4000',
          changeOrigin: true,
        },
      },
    },
  }
})