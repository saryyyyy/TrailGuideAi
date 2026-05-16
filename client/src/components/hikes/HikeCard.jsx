import { Link } from "react-router-dom"

const getRiskBadgeClass = (riskLevel) => {
  if (riskLevel === "high") return "badge-danger"
  if (riskLevel === "medium") return "badge-warn"
  return "badge-soft"
}

const getDifficultyLabel = (difficulty) => {
  if (difficulty === "high") return "Висока складність"
  if (difficulty === "medium") return "Середня складність"
  if (difficulty === "low") return "Низька складність"
  return "Складність не визначена"
}

const getRiskLabel = (riskLevel) => {
  if (riskLevel === "high") return "Високий ризик"
  if (riskLevel === "medium") return "Середній ризик"
  if (riskLevel === "low") return "Низький ризик"
  return "Ризик не визначено"
}

const statusLabels = {
  preparing: "Підготовка",
  started: "Розпочато",
  finished: "Завершено",
}

const HikeCard = ({ hike, onDelete, onStatusChange, isStatusUpdating }) => {
  const analysis = hike.HikeAnalysis || hike.analysis
  const weather = hike.HikeWeather || hike.weather

  const location = hike.resolvedLocation || hike.location
  const difficulty = analysis?.difficulty
  const riskLevel = analysis?.riskLevel

  return (
    <div className="card trip-card">
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 12,
          }}
        >
          <h3>{hike.title}</h3>

          <span className={`badge ${getRiskBadgeClass(riskLevel)}`}>
            {getRiskLabel(riskLevel)}
          </span>
        </div>

        <p>
          {location}
          {hike.country ? `, ${hike.country}` : ""}. Маршрут на{" "}
          {hike.distanceKm} км із набором висоти {hike.elevationGainM} м.
        </p>
      </div>

      <div className="meta">
        <span>{hike.hikeStartDate}</span>
        <span>{hike.distanceKm} км</span>
        <span>{hike.durationHours} год</span>
        <span>{getDifficultyLabel(difficulty)}</span>
        {weather?.temperature !== undefined && weather?.temperature !== null && (
          <span>{weather.temperature}°C</span>
        )}
      </div>

      <label className="hike-status-control">
        <span>Стан походу</span>

        <select
          value={hike.status}
          disabled={isStatusUpdating}
          onChange={(event) => onStatusChange(hike, event.target.value)}
        >
          <option value="preparing">{statusLabels.preparing}</option>
          <option value="started">{statusLabels.started}</option>
          <option value="finished">{statusLabels.finished}</option>
        </select>
      </label>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: "auto" }}>
        <Link to={`/hikes/${hike.id}`} className="btn btn-primary">
          Деталі
        </Link>

        <Link to={`/hikes/${hike.id}/edit`} className="btn btn-ghost">
          Редагувати
        </Link>

        <button className="btn btn-ghost" type="button" onClick={() => onDelete(hike.id)}>
          Видалити
        </button>
      </div>
    </div>
  )
}

export default HikeCard