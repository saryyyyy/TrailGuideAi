import { Link, useNavigate } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { getProfile } from "../api/authApi"
import { getMyHikes } from "../api/hikeApi"
import { useAuth } from "../context/AuthContext"

const getProfileUser = (data, fallbackUser) => {
  return data?.user || data?.profile || data || fallbackUser || null
}

const calculateStats = (hikes) => {
  const totalHikes = hikes.length

  const finishedHikes = hikes.filter((hike) => {
    return hike.status === "finished"
  }).length

  const activeHikes = hikes.filter((hike) => {
    return hike.status === "preparing" || hike.status === "started"
  }).length

  const totalDistance = hikes.reduce((sum, hike) => {
    return sum + Number(hike.distanceKm || 0)
  }, 0)

  const totalElevation = hikes.reduce((sum, hike) => {
    return sum + Number(hike.elevationGainM || 0)
  }, 0)

  return {
    totalHikes,
    finishedHikes,
    activeHikes,
    totalDistance,
    totalElevation,
  }
}

const ProfilePage = () => {
  const navigate = useNavigate()
  const { user: authUser, logout } = useAuth()

  const {
    data: profileData,
    isLoading: isProfileLoading,
    isError: isProfileError,
    error: profileError,
  } = useQuery({
    queryKey: ["profile"],
    queryFn: getProfile,
    retry: false,
  })

  const {
    data: hikesData,
    isLoading: isHikesLoading,
    isError: isHikesError,
  } = useQuery({
    queryKey: ["hikes"],
    queryFn: getMyHikes,
  })

  const user = getProfileUser(profileData, authUser)
  const hikes = hikesData?.hikes || []
  const stats = calculateStats(hikes)

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  return (
    <div className="profile-page">
      <section className="profile-hero">
        <div className="profile-hero-content">
          <div className="profile-avatar">
            {user?.email?.[0]?.toUpperCase() || "U"}
          </div>

          <div>
            <div className="badge badge-soft profile-badge">
              Активний користувач
            </div>

            <h1>Профіль користувача</h1>

            <p>
              Переглядайте інформацію про акаунт, статистику походів і швидко
              переходьте до планування нових маршрутів.
            </p>
          </div>
        </div>

        <div className="profile-hero-actions">
          <Link to="/hikes" className="btn btn-primary">
            Мої походи
          </Link>

          <Link to="/hikes/new" className="btn btn-ghost">
            Створити похід
          </Link>
        </div>
      </section>

      {isProfileLoading && (
        <div className="card soft">
          <strong>Завантаження профілю...</strong>
          <p style={{ marginTop: 6 }}>
            Отримуємо актуальні дані користувача з backend.
          </p>
        </div>
      )}

      {isProfileError && (
        <div className="alert alert-error">
          {profileError?.response?.data?.message ||
            "Не вдалося завантажити профіль. Показуємо локальні дані сесії."}
        </div>
      )}

      <section className="profile-grid">
        <div className="card profile-card">
          <div className="profile-card-head">
            <div>
              <h3>Обліковий запис</h3>
              <p>Основні дані користувача.</p>
            </div>

            <span className="badge badge-soft">Account</span>
          </div>

          <ul className="info-list">
            <li>
              <span>Email</span>
              <strong>{user?.email || "—"}</strong>
            </li>

            <li>
              <span>User ID</span>
              <strong>{user?.id || "—"}</strong>
            </li>
          </ul>

          <button
            type="button"
            className="btn btn-ghost profile-logout-btn"
            onClick={handleLogout}
          >
            Вийти з акаунта
          </button>
        </div>

        <div className="card profile-card">
          <div className="profile-card-head">
            <div>
              <h3>Статистика походів</h3>
              <p>Загальні показники за створеними маршрутами.</p>
            </div>

            <span className="badge badge-soft">Stats</span>
          </div>

          {isHikesLoading && (
            <div className="card soft">
              <strong>Завантаження статистики...</strong>
            </div>
          )}

          {isHikesError && (
            <div className="alert alert-error">
              Не вдалося завантажити статистику походів
            </div>
          )}

          {!isHikesLoading && !isHikesError && (
            <div className="profile-stats-grid">
              <div className="profile-stat">
                <span>Усього походів</span>
                <strong>{stats.totalHikes}</strong>
              </div>

              <div className="profile-stat">
                <span>Активні</span>
                <strong>{stats.activeHikes}</strong>
              </div>

              <div className="profile-stat">
                <span>Завершені</span>
                <strong>{stats.finishedHikes}</strong>
              </div>

              <div className="profile-stat">
                <span>Загальна дистанція</span>
                <strong>{stats.totalDistance.toFixed(1)} км</strong>
              </div>

              <div className="profile-stat wide">
                <span>Загальний набір висоти</span>
                <strong>{Math.round(stats.totalElevation)} м</strong>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="card profile-system-card">
        <div className="profile-card-head">
          <div>
            <h3>Можливості TrailGuide AI</h3>
            <p>
              Система допомагає планувати похід і контролювати готовність до
              маршруту.
            </p>
          </div>

          <span className="badge badge-soft">System</span>
        </div>

        <div className="profile-features">
          <div className="profile-feature">
            <span>01</span>
            <strong>Планування походів</strong>
            <p>
              Створення маршруту з датами, дистанцією, набором висоти та рівнем
              підготовки.
            </p>
          </div>

          <div className="profile-feature">
            <span>02</span>
            <strong>Погодні дані</strong>
            <p>
              Отримання погодних умов через OpenWeather API за координатами
              знайденої локації.
            </p>
          </div>

          <div className="profile-feature">
            <span>03</span>
            <strong>Оцінка ризику</strong>
            <p>
              Автоматичний розрахунок складності, ризику та попереджень для
              маршруту.
            </p>
          </div>

          <div className="profile-feature">
            <span>04</span>
            <strong>Чек-лист і AI</strong>
            <p>
              Контроль спорядження, власні пункти підготовки та рекомендації
              Gemini API.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default ProfilePage