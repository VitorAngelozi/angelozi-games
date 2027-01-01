import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Para publicar em subpasta: BASE=/jogos/ npm run build
  base: process.env.BASE ?? '/',
  plugins: [
    vue(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icone.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Angelozi Jogos',
        short_name: 'Angelozi',
        description: 'Jogos para jogar em turma com um celular só.',
        lang: 'pt-BR',
        display: 'standalone',
        background_color: '#ffd000',
        theme_color: '#ffd000',
        icons: [
          { src: 'icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2,mp3}'] },
    }),
  ],
  test: { include: ['src/**/*.test.ts'] },
})
