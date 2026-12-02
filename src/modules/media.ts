import { API_URL } from '../api'

// Адреса файлов из MinIO (http://localhost:9000/<bucket>/<file>) переводятся
// на второй маршрут прокси: /minio/<bucket>/<file> (на Pages — https://<IP ноутбука>:3000/minio/...).
const MINIO_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1):9000/

export const toProxyUrl = (url?: string | null) => (url ? url.replace(MINIO_ORIGIN, `${API_URL}/minio`) : '')
