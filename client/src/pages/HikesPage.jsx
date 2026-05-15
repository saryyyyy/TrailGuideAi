import { Link } from "react-router-dom"

const HikesPage = () => {
  return (
    <div className="screen">
      <div className="screen-header">
        <div className="screen-title">
          <h1>Мої походи</h1>
          <p>Створюйте маршрути, переглядайте оцінку складності, ризику, погоди та переходьте до чек-листа підготовки.</p>
        </div>

        <Link to="/hikes/new" className="btn btn-primary">
          Створити похід
        </Link>
      </div>

      <div className="grid-4" style={{ marginBottom: 18 }}>
        <div className="card kpi">
          <span className="helper">Активні маршрути</span>
          <strong>3</strong>
          <span className="helper">У роботі зараз</span>
        </div>

        <div className="card kpi">
          <span className="helper">Середній ризик</span>
          <strong>2 / 5</strong>
          <span className="helper">За останніми походами</span>
        </div>

        <div className="card kpi">
          <span className="helper">Чек-лист виконано</span>
          <strong>68%</strong>
          <span className="helper">Середній прогрес</span>
        </div>

        <div className="card kpi">
          <span className="helper">AI-рекомендації</span>
          <strong>5</strong>
          <span className="helper">Згенеровано для походів</span>
        </div>
      </div>

      <div className="grid-3">
        <div className="card trip-card">
          <div>
            <h3>Похід на Синевир</h3>
            <p>Одноденний маршрут із помірним навантаженням та автоматично згенерованим чек-листом спорядження.</p>
          </div>

          <div className="meta">
            <span>Яремче</span>
            <span>12 км</span>
            <span>Середній ризик</span>
          </div>

          <Link to="/hikes/1" className="btn btn-ghost">
            Деталі походу
          </Link>
        </div>

        <div className="card trip-card">
          <div>
            <h3>Карпати • Ґорґани</h3>
            <p>Маршрут з більшим набором висоти, вищою складністю та розширеним списком спорядження.</p>
          </div>

          <div className="meta">
            <span>Ґорґани</span>
            <span>17 км</span>
            <span>Висока складність</span>
          </div>

          <Link to="/hikes/2" className="btn btn-ghost">
            Деталі походу
          </Link>
        </div>

        <div className="hero-panel">
          <div style={{ position: "relative", zIndex: 1 }}>
            <div className="badge" style={{ background: "rgba(255,255,255,0.12)", color: "white", marginBottom: 16 }}>
              Trail insight
            </div>
            <h3 style={{ fontSize: 28, lineHeight: 1.08, marginBottom: 12 }}>
              Усі ключові результати аналізу — на одному екрані
            </h3>
            <p className="helper" style={{ marginBottom: 18 }}>
              Погода, рівень ризику, попередження, список спорядження та AI-рекомендації доступні одразу після створення маршруту.
            </p>
            <Link to="/hikes/new" className="btn btn-primary">
              Створити новий маршрут
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HikesPage