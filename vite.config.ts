import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Relative base so dist/ can be served from any path or static host.
export default defineConfig({
  base: './',
  plugins: [vue()],
  build: { assetsInlineLimit: 0 },
})
