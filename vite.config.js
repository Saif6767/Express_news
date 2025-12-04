// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'
// import tailwindcss from '@tailwindcss/vite'

// export default defineConfig({
//   plugins: [
//     [react(),tailwindcss(),]
//   ],
//   server: {
//     allowedHosts: [
//       'newslion.nexprism.in',
//       'localhost',
//       '127.0.0.1'
//     ],
//   }
// })

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: [
      'newslion.nexprism.in',
      'lionexpress.in',
      'www.lionexpress.in',
      'localhost',
      '127.0.0.1'
    ],
    // host: true, // uncomment if you want to expose to LAN
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks - separate large libraries
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'redux-vendor': ['react-redux', '@reduxjs/toolkit'],
          'ui-vendor': ['react-toastify'],
        },
      },
    },
    // Increase chunk size warning limit to 1000kB
    chunkSizeWarningLimit: 1000,
  },
})
