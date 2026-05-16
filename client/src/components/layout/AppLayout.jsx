import { Link, NavLink, Outlet, useNavigate } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"

const AppLayout = () => {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  return (
    <div className="page-shell">
      <header className="topbar">
        <div className="container topbar-inner">
          <Link className="brand" to="/hikes">
            <div className="brand-mark">▲</div>
            <div>
              <div>TrailGuide AI</div>
              <div className="brand-sub">Планування туристичних походів</div>
            </div>
          </Link>

                <nav className="nav">
          <NavLink to="/hikes" end>
            Мої походи
          </NavLink>

          <NavLink to="/hikes/new">
            Створити похід
          </NavLink>

          <NavLink to="/profile">
            Профіль
          </NavLink>
        </nav>

          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <span className="brand-sub">{user?.email}</span>
            <button className="btn btn-ghost" onClick={handleLogout}>
              Вийти
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default AppLayout