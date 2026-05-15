import { Navigate, Route, Routes } from "react-router-dom"
import ProtectedRoute from "./components/layout/ProtectedRoute"
import AppLayout from "./components/layout/AppLayout"
import LoginPage from "./pages/LoginPage"
import RegisterPage from "./pages/RegisterPage"
import HikesPage from "./pages/HikesPage"
import ProfilePage from "./pages/ProfilePage"

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/hikes" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/hikes" element={<HikesPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/hikes" replace />} />
    </Routes>
  )
}

export default App