import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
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

// Приложение с GitHub Pages обращается к dev-серверу ноутбука с другого origin:
// разрешаем ему запросы с кукой (CORS) и доступ из публичного сайта в локальную сеть.
const PAGES_ORIGIN = 'https://djava2104.github.io'

const pagesCors = (): Plugin => ({
  name: 'pages-cors',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.headers.origin !== PAGES_ORIGIN) return next()
      res.setHeader('Access-Control-Allow-Origin', PAGES_ORIGIN)
      res.setHeader('Access-Control-Allow-Credentials', 'true')
      res.setHeader('Access-Control-Allow-Private-Network', 'true')
      res.setHeader('Vary', 'Origin')
      if (req.method === 'OPTIONS') {
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        res.setHeader('Access-Control-Allow-Headers', req.headers['access-control-request-headers'] ?? '*')
        res.statusCode = 204
        return res.end()
      }
      next()
    })
  },
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // `vite build --mode pages` — сборка для GitHub Pages (только mock), иначе приложение в корне сайта
  const base = mode === 'pages' ? `/${REPO_NAME}/` : '/'

  return {
    base,
    plugins: [
      react(),
      pagesCors(),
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
      cors: false, // CORS для GitHub Pages — плагин pagesCors
      // Обратный прокси (Node.js-сервер Vite): телефон обращается к ноутбуку по HTTPS,
      // а Vite пересылает запросы веб-сервису и MinIO на этом же ноутбуке.
      proxy: {
        '/api': {
          target: 'http://localhost:8000',
          changeOrigin: true,
          // По HTTPS кука sessionId помечается SameSite=None; Secure — тогда браузер
          // отправляет её и из приложения на github.io (кросс-сайтовый запрос).
          configure: (proxy) => {
            if (!https) return
            proxy.on('proxyRes', (proxyRes) => {
              const cookies = proxyRes.headers['set-cookie']
              if (cookies) {
                proxyRes.headers['set-cookie'] = cookies.map(
                  (c) => c.replace(/;\s*samesite=\w+/i, '') + '; SameSite=None; Secure',
                )
              }
            })
          },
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
