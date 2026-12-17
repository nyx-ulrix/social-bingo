import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Served under /dashboard/ next to the player app; reads the shared root .env.
export default defineConfig({
  base: '/dashboard/',
  envDir: '..',
  // the player app's src/lib/boardLayout.ts is shared with the dashboard
  server: { fs: { allow: ['..'] } },
  plugins: [react(), tailwindcss()],
})
