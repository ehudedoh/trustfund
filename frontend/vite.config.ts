import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:8000', changeOrigin: true },
      '/health': { target: 'http://localhost:8000', changeOrigin: true },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // une nouvelle version remplace tout de suite l'ancienne (pas d'écran périmé gardé en cache)
      workbox: { clientsClaim: true, skipWaiting: true, cleanupOutdatedCaches: true },
      includeAssets: ['favicon.svg', 'favicon-32.png', 'icon-192.png'],
      manifest: {
        name: 'TrustFund',
        short_name: 'TrustFund',
        description: 'Escrow Solana pour le Togo',
        theme_color: '#6D28D9',
        background_color: '#F4F0FA',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512-maskable.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});
