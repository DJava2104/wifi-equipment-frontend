import axios from 'axios'
import { Api } from './Api'

// Адрес веб-сервиса. Локально пустой: запросы идут на тот же origin (https://<IP>:3000/api/...),
// а Vite проксирует их на FastAPI. На GitHub Pages — адрес ноутбука из .env.pages
// (https://192.168.0.117:3000), Vite на ноутбуке разрешает запросы с github.io (CORS).
export const API_URL: string = import.meta.env.VITE_API_URL ?? ''

// Экземпляр сгенерированного клиента.
export const api = new Api({
  baseURL: API_URL,
  withCredentials: true,
})

// Для авторизации/деавторизации — только axios, без кодогенерации и thunk.
export const authClient = axios.create({
  baseURL: `${API_URL}/api`,
  withCredentials: true,
})
