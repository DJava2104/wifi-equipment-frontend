import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import 'bootstrap/dist/css/bootstrap.min.css'
import './MobileApp.css'
import './Adaptive.css'
import App from './App.tsx'
import { registerSW } from 'virtual:pwa-register'
import { store } from './store'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
)

// PWA: регистрация service worker (vite-plugin-pwa) — кеширование и работа офлайн
if ('serviceWorker' in navigator) {
  registerSW({ immediate: true })
}
