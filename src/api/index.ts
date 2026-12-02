import axios from 'axios'
import { Api } from './Api'

// Сборка для GitHub Pages (`vite build --mode pages`): статический сайт без бэкенда —
// плитка и лента работают только на mock-коллекции, вход и добавление скрыты.
// Полная версия с веб-сервисом — по HTTPS через ноутбук: https://<IP ноутбука>:3000
export const IS_PAGES = import.meta.env.MODE === 'pages'

// Экземпляр сгенерированного клиента. baseURL пустой: запросы идут на тот же origin
// (http://localhost:3000/api/...), а Vite проксирует их на FastAPI — без CORS.
export const api = new Api({
  baseURL: '',
  withCredentials: true,
})

// Для авторизации/деавторизации — только axios, без кодогенерации и thunk.
export const authClient = axios.create({
  baseURL: '/api',
  withCredentials: true,
})
