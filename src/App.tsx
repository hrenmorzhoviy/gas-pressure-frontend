import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { TabBar } from './components/TabBar'
import { CatalogPage } from './pages/CatalogPage'
import { ReelsPage } from './pages/ReelsPage'
import { AddPage } from './pages/AddPage'
import { LoginPage } from './pages/LoginPage'
import { useAppSelector, useGasBusy } from './modules/gasHooks'
import { isPagesDemo } from './modules/gasMode'

const GasRouter = isPagesDemo ? HashRouter : BrowserRouter

function App() {
  const user = useAppSelector(state => state.auth.user)
  const busy = useGasBusy()
  return (
    <GasRouter>
      <div className="app-shell">
        <Routes>
          <Route path="/" element={<Navigate to="/gases" replace />} />
          <Route path="/gases" element={<CatalogPage />} />
          <Route path="/feed" element={<ReelsPage />} />
          <Route path="/feed/:id" element={<ReelsPage />} />
          <Route path="/reels" element={<Navigate to="/feed" replace />} />
          <Route path="/reels/:id" element={<ReelsPage />} />
          {!isPagesDemo && <>
            <Route path="/add" element={user ? <AddPage /> : <Navigate to="/login" replace />} />
            <Route path="/login" element={<LoginPage />} />
          </>}
          <Route path="*" element={<Navigate to="/gases" replace />} />
        </Routes>
        <TabBar />
        {busy && <div className="gas-loader" role="status">
          <span className="spinner-border spinner-border-sm" aria-hidden="true" /> Загрузка…
        </div>}
      </div>
    </GasRouter>
  )
}

export default App
