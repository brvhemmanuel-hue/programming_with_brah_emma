import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  server: { proxy: { '/api': 'http://localhost:4000' } },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'icons/apple-touch-icon.png', 'offline.html'],
      manifest: {
        name: 'Programming with Brahemma', short_name: 'Brahemma',
        description: 'Learn programming step by step with Brah Emma.',
        start_url: '/', scope: '/', display: 'standalone', orientation: 'portrait',
        theme_color: '#2563eb', background_color: '#f4f7fc', categories: ['education'],
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        navigateFallback: '/index.html',
        // API calls must always come fresh from the network
        navigateFallbackDenylist: [/^\/api\//],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          // Public course listing only. Everything else under /api is never cached.
          { urlPattern: ({ url }) => url.pathname === '/api/courses', handler: 'NetworkFirst',
            options: { cacheName: 'courses-list', networkTimeoutSeconds: 4, expiration: { maxEntries: 5, maxAgeSeconds: 86400 } } },
          { urlPattern: ({ url }) => url.pathname.startsWith('/api/'), handler: 'NetworkOnly' },
          { urlPattern: ({ url }) => url.hostname.endsWith('.public.blob.vercel-storage.com') && /\.(png|jpe?g|webp|gif|avif)$/i.test(url.pathname), handler: 'StaleWhileRevalidate',
            options: { cacheName: 'thumbs', expiration: { maxEntries: 60, maxAgeSeconds: 604800 } } },
        ],
      },
    }),
  ],
});
