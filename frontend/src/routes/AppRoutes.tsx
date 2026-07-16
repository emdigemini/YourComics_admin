import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import MainLayout from "../components/MainLayout"
import ScrapeDashboard from "../pages/ScrapeDashboard"
import Sources from "../pages/Sources"
import Settings from "../pages/Settings"

function AppRoutes() {
  return (
    <Router>
      <Routes>
        <Route element={ <MainLayout /> }>
          <Route path="/" element={<ScrapeDashboard />} />
          <Route path="/sources" element={<Sources />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default AppRoutes