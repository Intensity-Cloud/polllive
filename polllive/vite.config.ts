import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules')) {
            if (id.includes('framer-motion')) return 'vendor_motion'
            if (id.includes('recharts') || id.includes('d3-')) return 'vendor_charts'
            if (id.includes('dexie') || id.includes('zustand') || id.includes('nanoid')) return 'vendor_data'
            if (id.includes('react-router') || id.includes('/react/') || id.includes('/react-dom/')) return 'vendor_react'
          }
        },
      },
    },
  },
})
