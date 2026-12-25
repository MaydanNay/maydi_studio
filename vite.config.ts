import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiTarget = env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:8000'
  const roastTarget = env.VITE_OFFER_ROASTER_PROXY_TARGET || apiTarget

  return {
    base: '/',
    // По manifest пререндер находит стили и код отдельных страниц; из dist он потом удаляется.
    build: { manifest: true },
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        // Roast can target Worker VM (:8005) while admin/projects stay on :8000
        '/api/v1/tools/roast': {
          target: roastTarget,
          changeOrigin: true,
        },
        // Same-origin /api → FastAPI during local dev (avoids CORS pain)
        '/api': {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
  }
})
