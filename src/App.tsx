import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './hooks/useAuth'
import { Layout } from './components/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { GalleryPage } from './pages/Gallery'
import { LoginPage } from './pages/Login'
import { PlayerDetailPage } from './pages/PlayerDetail'
import { ScoreboardPage } from './pages/Scoreboard'
import { WinnersPage } from './pages/Winners'
import { SettingsPage } from './pages/Settings'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route index element={<ScoreboardPage />} />
              <Route path="gallery" element={<GalleryPage />} />
              <Route path="winners" element={<WinnersPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="players/:playerId" element={<PlayerDetailPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
