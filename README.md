# Wi-Fi Routers — фронтенд (лабораторная работа №7)

SPA на **React + TypeScript + Vite** для каталога Wi-Fi роутеров: интерфейс гостя и интерфейс пользователя. Страницы — **плитка**, **лента**, **добавление** и **вход** — в стиле лабораторной №1 (фиолетовый `#4F46E5`, розовый hover `#FFE4EC`, корпус «телефона» 9:16).

Карточки загружаются из веб-сервиса FastAPI [wifi-equipment](https://github.com/DJava2104/wifi-equipment) (ветка `lab4`). Состояние приложения хранится в **Redux Toolkit**, запросы к доменам услуг выполняются через **redux-thunk** и **сгенерированный из Swagger клиент axios**.

## Лабораторная №7: GitHub Pages, PWA, HTTPS, адаптивность

### GitHub Pages и вход с github.io

```bash
npm run deploy
```

`predeploy` собирает приложение в режиме `pages` (`vite build --mode pages`, `base: '/wifi-equipment-frontend/'`) и копирует `index.html` в `404.html`, чтобы прямые ссылки вида `/feed/1` открывались на Pages. `gh-pages -d dist` публикует папку `dist` в ветку `gh-pages`. Адрес: <https://djava2104.github.io/wifi-equipment-frontend/>. Pages — статический хостинг, поэтому запросы `/api` и `/minio` приложение с Pages отправляет на ноутбук: адрес задан в `.env.pages` (`VITE_API_URL=https://192.168.0.117:3000`) и используется в `src/api/index.ts` и `toProxyUrl`. Чтобы войти с github.io, на ноутбуке должны работать веб-сервис и `npm run dev`, а телефон должен быть в той же Wi-Fi сети и доверять `certs/ca.crt`. Если ноутбук недоступен, гость видит mock-коллекцию (метка `mock`).

Dev-сервер Vite разрешает запросы с `https://djava2104.github.io` (плагин `pagesCors` в `vite.config.ts`: `Access-Control-Allow-Origin`, `Allow-Credentials`, `Allow-Private-Network`, ответ на preflight `OPTIONS`) и по HTTPS помечает куку `sessionId` как `SameSite=None; Secure`, чтобы браузер отправлял её из приложения на github.io. Chrome при первом запросе спрашивает разрешение на доступ к устройствам локальной сети — нужно разрешить.

`BrowserRouter basename={import.meta.env.BASE_URL}` и пути к изображению и видео по умолчанию через `BASE_URL` учитывают адрес приложения на Pages.

### PWA

`vite-plugin-pwa` (`vite.config.ts`): `manifest` (название «Wi-Fi роутеры», иконки `public/pwa-*.png`, `display: standalone`), service worker с кешированием страниц, mock-данных, изображения и видео по умолчанию — приложение открывается в авиарежиме. Регистрация — `registerSW` в `src/main.tsx`.

### HTTPS и доступ с телефона по IP

```bash
npm run certs
npm run dev
```

`npm run certs` (пакет `mkcert`) создаёт в `certs/` свой центр сертификации `ca.crt` и сертификат `cert.crt` для `localhost`, `127.0.0.1` и IP ноутбука `192.168.0.117` (если IP другой — поменяйте его в скрипте и в `.env.pages`). Папка `certs/` и ключи `*.key` в git не попадают.

Dev-сервер Vite (Node.js) работает как обратный прокси по HTTPS: `server.https` — сертификат, `server.host: true` — доступ из локальной сети. Телефон в той же Wi-Fi сети открывает `https://192.168.0.117:3000`, а запросы `/api` и `/minio` уходят на бэкенд и MinIO ноутбука. Чтобы телефон доверял сертификату, установите на нём `certs/ca.crt` (Настройки → Безопасность → Установить сертификат). Запуск по HTTP: `NO_HTTPS=1 npm run dev`.

### Адаптивность (`src/Adaptive.css`, `TilePage`)

На компьютере и планшете приложение сохраняет размер телефона, на самом телефоне занимает весь экран. Колонки плитки — CSS Grid `.tile-grid`:

| Ширина экрана | Приложение | Колонок плитки |
|---|---|---|
| < 360px (узкий телефон) | на весь экран | 1, фильтр в столбик |
| 360–479px (телефон) | на весь экран | 2 |
| 480–575px (большой телефон, горизонтально) | на весь экран | 3 |
| ≥ 576px (планшет, компьютер) | корпус телефона 400px, 9:16 | 2 |

Отступ между карточками — 16px, изображение карточки — квадрат 1:1 на всю ширину колонки. Если окно ниже корпуса, корпус уменьшается, сохраняя пропорции 9:16.

## Технологии

| Пакет | Версия | Зачем |
|---|---|---|
| react, react-dom | 19 | компоненты |
| typescript | 7 | типы, в том числе сгенерированные из Swagger |
| vite + @vitejs/plugin-react | 8 / 6 | сборка, dev-сервер на порту 3000, обратный прокси |
| react-router-dom | 7 | маршруты `/`, `/feed/:id?`, `/add`, `/login` |
| react-bootstrap, bootstrap | 2.10 / 5.3 | `Card`, `Form`, `Button`, `Spinner`, `Alert` |
| @reduxjs/toolkit, react-redux | 2 / 9 | store, слайсы, `createAsyncThunk` (redux-thunk подключён в `configureStore`) |
| axios | 1 | HTTP-клиент (сгенерированный `Api.ts` и авторизация) |
| swagger-typescript-api | 13 | кодогенерация `src/api/Api.ts` из `/openapi.json` |

## Запуск

1. Запустить веб-сервис (PostgreSQL, Redis, MinIO и FastAPI на `http://localhost:8000`) из репозитория бэкенда, ветка `lab4`.
2. Запустить фронтенд:

```bash
npm install
npm run dev
```

Приложение: <http://localhost:3000>. Production-сборка: `npm run build`.

Если веб-сервис не запущен, **гость** видит карточки из mock-коллекции (на плитке рядом с «Найдено» появляется метка `mock`).

## Обратный прокси (CORS)

SPA обращается только к своему origin `http://localhost:3000`, а dev-сервер Vite пересылает запросы дальше (`vite.config.ts`):

| Маршрут SPA | Куда проксируется | Что |
|---|---|---|
| `/api/...` | `http://localhost:8000/api/...` | AJAX-запросы к веб-сервису |
| `/minio/...` | `http://localhost:9000/...` | изображения и видео из MinIO (S3) |

Веб-сервис возвращает адреса файлов вида `http://localhost:9000/<bucket>/<file>`, функция `toProxyUrl` (`src/modules/media.ts`) переводит их на маршрут `/minio/<bucket>/<file>`. Кука сессии `sessionId` ставится на тот же origin, поэтому браузер отправляет её со всеми запросами `/api`.

## Кодогенерация

```bash
npm run generate-api
```

Скрипт `scripts/generate-api.mjs` скачивает `http://localhost:8000/openapi.json` и создаёт `src/api/Api.ts` (`httpClientType: 'axios'`). Методы сгруппированы по пути, имя метода берётся из имени обработчика FastAPI:

| Сгенерированный метод | Запрос | Thunk |
|---|---|---|
| `api.routers.getRouters` | `GET /api/routers?freq_min=&freq_max=` | `getRoutersList` |
| `api.router.getRouter` | `GET /api/router?id_routers=&next=` | `getRouterFeed` |
| `api.router.getDraft` | `GET /api/router/draft` | `getRouterDraft` |
| `api.router.createRouter` | `POST /api/router` (multipart) | `createRouterDraft` |
| `api.router.publishRouter` | `PUT /api/router/{id}` | `publishRouterDraft` |
| `api.router.deleteRouter` | `DELETE /api/router/{id}` | `deleteRouterItem` |
| `api.router.likeRouter` | `POST /api/router/{id}` | `likeRouterItem` |

Экземпляр клиента — `src/api/index.ts` (`new Api({ baseURL: '', withCredentials: true })`).

## Авторизация

Вход и выход — **только axios** (`authClient` в `src/api/index.ts`), без кодогенерации и thunk. Ответ сервера вручную передаётся в Redux:

- `POST /api/login` → `dispatch(setUser(user))` — интерфейс пользователя: в меню появляется **«Выход»** с логином, становится доступно **«Добавление»**, лайки и удаление своих роутеров;
- `POST /api/logout` → `dispatch(resetUser())` — интерфейс гостя, фильтр по частоте сбрасывается (`extraReducers` в `routersSlice`).

Состояние Redux не сохраняется между перезагрузками: после **F5** приложение возвращается в состояние гостя, а HttpOnly-кука `sessionId` остаётся в браузере (вкладка Application → Cookies).

## Состояние Redux

| Слайс | Состояние | Действия |
|---|---|---|
| `user` | `id_user`, `username`, `isAuthenticated` | `setUser`, `resetUser` |
| `routers` | `freqMin`, `freqMax` (фильтр), `routers`, `loading`, `isMock`, `error` | `setFreqMin`, `setFreqMax`, thunk `getRoutersList`, `deleteRouterItem` |
| `feed` | `router` (текущая карточка ленты), `loading`, `error` | thunk `getRouterFeed`, `likeRouterItem` |
| `draft` | `draft` (черновик), `loading`, `error` | thunk `getRouterDraft`, `createRouterDraft`, `publishRouterDraft` |

Пока выполняется любой запрос (`loading` в слайсах), поверх экрана показывается анимация `Spinner`, которая блокирует кнопки пользователя (`AppLayout`).

## Страницы

| Страница | Маршрут | Гость | Пользователь |
|---|---|---|---|
| Плитка (`TilePage`) | `/` | список и фильтр по частоте | + кнопка 🗑️ на своих карточках (`is_creator = 1`) |
| Лента (`FeedPage`) | `/feed/:id?` | карточка, «Следующий», счётчик ♥ | + лайк / снятие лайка, удаление своего роутера |
| Добавление (`AddPage`) | `/add` | недоступно | как в лаб. 4: шаг 1 — фото, видео и название → «Далее» (черновик); шаг 2 — превью, частота, максимальная скорость, описание → «Опубликовать» |
| Вход (`LoginPage`) | `/login` | вход (логин и пароль) | — (в меню «Выход») |

## Структура

```text
scripts/
  generate-api.mjs      кодогенерация клиента из Swagger
src/
  api/
    Api.ts              сгенерированный клиент (не редактировать вручную)
    index.ts            экземпляр api и authClient (axios)
  store/index.ts        configureStore, RootState, useAppDispatch, useAppSelector
  slices/               userSlice, routersSlice, feedSlice, draftSlice
  components/           RouterCard, FrequencyFilter, TabBar
  pages/                TilePage, FeedPage, AddPage, LoginPage
  modules/
    routersApi.ts       тип Router, mock-функции getRoutersMock, getRouterFeedMock
    mock.ts             ROUTERS_MOCK — mock-коллекция роутеров
    media.ts            toProxyUrl — адреса MinIO через прокси
    defaults.ts         изображение и видео по умолчанию
```
