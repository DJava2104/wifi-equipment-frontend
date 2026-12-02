import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Имя репозитория на GitHub: приложение на Pages открывается по адресу
// https://djava2104.github.io/wifi-equipment-frontend/
const REPO_NAME = 'wifi-equipment-frontend'

// Сертификаты для HTTPS создаются командой `npm run certs` (папка certs/ не попадает в git).
const certDir = path.resolve(import.meta.dirname, 'certs')
const certFile = path.join(certDir, 'cert.crt')
const keyFile = path.join(certDir, 'cert.key')
// NO_HTTPS=1 — запустить по обычному HTTP, даже если сертификаты есть
const https = !process.env.NO_HTTPS && fs.existsSync(certFile) && fs.existsSync(keyFile)
  ? { key: fs.readFileSync(keyFile), cert: fs.readFileSync(certFile) }
  : undefined

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // `vite build --mode pages` — сборка для GitHub Pages (только mock), иначе приложение в корне сайта
  const base = mode === 'pages' ? `/${REPO_NAME}/` : '/'

  return {
    base,
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        devOptions: { enabled: true },
        includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'DefaultImage.svg'],
        manifest: {
          name: 'Wi-Fi роутеры',
          short_name: 'Wi-Fi роутеры',
          description: 'Каталог Wi-Fi роутеров: плитка, лента и добавление',
          lang: 'ru',
          start_url: base,
          scope: base,
          display: 'standalone',
          orientation: 'portrait-primary',
          background_color: '#0b1020',
          theme_color: '#4f46e5',
          icons: [
            { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
            { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
            { src: 'pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          // в офлайне работают страницы, mock-данные, изображение и видео по умолчанию
          globPatterns: ['**/*.{js,css,html,svg,png,mp4}'],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          navigateFallbackDenylist: [/^\/api/, /^\/minio/],
        },
      }),
    ],
    server: {
      port: 3000,
      host: true, // доступ с телефона по IP ноутбука в локальной сети
      https,
      // Обратный прокси (Node.js-сервер Vite): телефон обращается к ноутбуку по HTTPS,
      // а Vite пересылает запросы веб-сервису и MinIO на этом же ноутбуке.
      proxy: {
        '/api': {
          target: 'http://localhost:8000',
          changeOrigin: true,
        },
        '/minio': {
          target: 'http://localhost:9000',
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/minio/, ''),
        },
      },
    },
  }
})
