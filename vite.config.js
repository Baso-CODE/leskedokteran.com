import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Pecah library besar agar bisa di-cache terpisah dan diunduh paralel
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('@fortawesome')) return 'vendor-icons'
          if (id.includes('swiper')) return 'vendor-swiper'
          if (id.includes('react-slick') || id.includes('slick-carousel')) return 'vendor-slick'
          if (id.includes('sweetalert2')) return 'vendor-swal'
          if (id.includes('@emailjs')) return 'vendor-emailjs'
          return undefined
        },
      },
    },
  },
})
