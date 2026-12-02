import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { IS_PAGES } from './api'
import { AppLayout } from './AppLayout'
import { ROUTES } from './Routes'
import { AddPage } from './pages/AddPage'
import { FeedPage } from './pages/FeedPage'
import { LoginPage } from './pages/LoginPage'
import TilePage from './pages/TilePage'

function App() {
  return (
    // basename: на GitHub Pages приложение лежит в /wifi-equipment-frontend/, локально — в корне
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path={ROUTES.TILE} element={<TilePage />} />
          <Route path={`${ROUTES.FEED}/:id?`} element={<FeedPage />} />
          {/* GitHub Pages — только просмотр mock: добавления и входа нет */}
          <Route path={ROUTES.ADD} element={IS_PAGES ? <Navigate to={ROUTES.TILE} replace /> : <AddPage />} />
          <Route path={ROUTES.LOGIN} element={IS_PAGES ? <Navigate to={ROUTES.TILE} replace /> : <LoginPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
