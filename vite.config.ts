import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { createLocalMiddleware } from './scripts/local.mjs'

export default defineConfig({
  base: '/ai-inspiration-workbench/',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'local-inspiration-library',
      apply: 'serve',
      async configureServer(server) {
        server.middlewares.use(await createLocalMiddleware(server.config.root, server.config.base))
      },
    },
  ],
})
