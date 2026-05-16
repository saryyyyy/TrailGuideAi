import { Link, useParams } from "react-router-dom"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { getHikeById, updateHike } from "../api/hikeApi"
import { buildHikePayload } from "../utils/hikePayload"
import {
  formatCoordinate,
  formatDate,
  getAnalysisFromHike,
  getDifficultyLabel,
  getRiskBadgeClass,
  getRiskLabel,
  getWeatherFromHike,
  translateWarning,
  translateWeatherCondition,
  getStatusBadgeClass,
  getStatusLabel,
} from "../utils/hikeFormat"

import ChecklistSection from "../components/hikes/ChecklistSection"
import AiRecommendationSection from "../components/hikes/AiRecommendationSection"




const HikeDetailsPage = () => {
  const { id } = useParams()

  const queryClient = useQueryClient()

  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["hike", id],
    queryFn: () => getHikeById(id),
  })

  const hike = data?.hike
  const analysis = getAnalysisFromHike(hike)
  const weather = getWeatherFromHike(hike)

  const warnings = Array.isArray(analysis?.warnings)
    ? analysis.warnings
    : []


    const statusMutation = useMutation({
  mutationFn: (status) => {
    return updateHike(
      hike.id,
      buildHikePayload(hike, {
        status,
      })
    )
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["hike", id] })
    queryClient.invalidateQueries({ queryKey: ["hikes"] })
    queryClient.invalidateQueries({ queryKey: ["checklist", id] })
    queryClient.invalidateQueries({ queryKey: ["ai-recommendation", id] })
  },
})

  if (isLoading) {
    return (
      <div className="screen">
        <div className="card soft">
          <strong>Завантаження походу...</strong>
          <p style={{ marginTop: 6 }}>
            Отримуємо параметри маршруту, погодні дані та результати аналізу.
          </p>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="screen">
        <div className="alert alert-error">
          {error?.response?.data?.message || "Не вдалося завантажити похід"}
        </div>

        <Link to="/hikes" className="btn btn-ghost" style={{ marginTop: 18 }}>
          ← До походів
        </Link>
      </div>
    )
  }

  if (!hike) {
    return (
      <div className="screen">
        <div className="alert alert-error">
          Похід не знайдено
        </div>

        <Link to="/hikes" className="btn btn-ghost" style={{ marginTop: 18 }}>
          ← До походів
        </Link>
      </div>
    )
  }

  return (
    <div className="screens">
      <section className="screen">
        <div className="screen-header">
          <div className="screen-title">
            <h1>{hike.title}</h1>
            <p>
              {hike.resolvedLocation || hike.location}
              {hike.country ? `, ${hike.country}` : ""}. Детальна інформація
              про маршрут, погодні умови, рівень складності та ризику.
            </p>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link to="/hikes" className="btn btn-ghost">
              ← До походів
            </Link>

            <Link to={`/hikes/${hike.id}/edit`} className="btn btn-primary">
              Редагувати
            </Link>
          </div>
        </div>

        <div className="grid-4">
          <div className="card kpi">
            <span className="helper">Дистанція</span>
            <strong>{hike.distanceKm} км</strong>
            <span className="helper">Загальна довжина маршруту</span>
          </div>

          <div className="card kpi">
            <span className="helper">Набір висоти</span>
            <strong>{hike.elevationGainM} м</strong>
            <span className="helper">Орієнтовне фізичне навантаження</span>
          </div>

          <div className="card kpi">
            <span className="helper">Тривалість</span>
            <strong>{hike.durationHours} год</strong>
            <span className="helper">Очікуваний час проходження</span>
          </div>
          <div className="card kpi">
            <span className="helper">Статус</span>

            <strong style={{ fontSize: 26 }}>
                {getStatusLabel(hike.status)}
            </strong>

            <select
                className="status-inline-select"
                value={hike.status}
                disabled={statusMutation.isPending}
                onChange={(event) => {
                statusMutation.mutate(event.target.value)
                }}
            >
                <option value="preparing">Підготовка</option>
                <option value="started">Розпочато</option>
                <option value="finished">Завершено</option>
            </select>
            </div>
        </div>
      </section>

      <section className="screen">
        <div className="screen-header">
          <div className="screen-title">
            <h2>Аналіз маршруту</h2>
            <p>
              Система автоматично оцінює складність і ризик на основі параметрів
              маршруту, рівня підготовки та погодних умов.
            </p>
          </div>

          <span className={`badge ${getRiskBadgeClass(analysis?.riskLevel)}`}>
            Ризик: {getRiskLabel(analysis?.riskLevel)}
          </span>
        </div>

        <div className="grid-2">
          <div className="card">
            <h3>Складність і ризик</h3>

            <div className="grid-2" style={{ marginTop: 14 }}>
              <div className="card soft">
                <span className="helper">Рівень складності</span>
                <strong style={{ display: "block", marginTop: 8, fontSize: 28 }}>
                  {getDifficultyLabel(analysis?.difficulty)}
                </strong>
              </div>

              <div className="card soft">
                <span className="helper">Рівень ризику</span>
                <strong style={{ display: "block", marginTop: 8, fontSize: 28 }}>
                  {getRiskLabel(analysis?.riskLevel)}
                </strong>
              </div>
            </div>

            {warnings.length > 0 ? (
              <div style={{ marginTop: 18 }}>
                <h4>Попередження</h4>

                <ul className="warning-list">
                {warnings.map((warning, index) => (
                    <li className="warning-item" key={`${warning}-${index}`}>
                    <span>{translateWarning(warning)}</span>
                    <span className="badge badge-warn">Попередження</span>
                    </li>
                ))}
                </ul>
              </div>
            ) : (
              <p style={{ marginTop: 18 }}>
                Критичних попереджень для цього маршруту не виявлено.
              </p>
            )}
          </div>

          <div className="hero-panel">
            <div style={{ position: "relative", zIndex: 1 }}>
              <div
                className="badge"
                style={{
                  background: "rgba(255,255,255,0.12)",
                  color: "white",
                  marginBottom: 16,
                }}
              >
                Trail insight
              </div>

              <h3 style={{ fontSize: 28, lineHeight: 1.08, marginBottom: 12 }}>
                Перед стартом перевір чек-лист і сформуй AI-рекомендацію
              </h3>

              <p className="helper" style={{ marginBottom: 18 }}>
                На основі цього маршруту система може показати спорядження,
                погодні ризики та персональну текстову рекомендацію.
              </p>

              <div style={{ display: "grid", gap: 10 }}>
                <a href="#checklist" className="btn btn-primary">
                  Перейти до чек-листа
                </a>

                <a href="#ai" className="btn btn-ghost">
                  AI-рекомендація
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="screen">
        <div className="screen-header">
          <div className="screen-title">
            <h2>Погодні умови</h2>
            <p>
              Погодні дані отримуються за координатами знайденої локації та
              враховуються під час оцінки ризику.
            </p>
          </div>

          <span className="badge badge-soft">
            {weather?.source || "OpenWeather"}
          </span>
        </div>

        {weather ? (
          <div className="grid-4">
            <div className="card kpi">
              <span className="helper">Температура</span>
              <strong>{weather.temperature ?? "—"}°C</strong>
              <span className="helper">Поточна або прогнозна температура</span>
            </div>

            <div className="card kpi">
              <span className="helper">Вітер</span>
              <strong>{weather.windSpeed ?? "—"}</strong>
              <span className="helper">Швидкість вітру</span>
            </div>

            <div className="card kpi">
              <span className="helper">Вологість</span>
              <strong>{weather.humidity ?? "—"}%</strong>
              <span className="helper">Відносна вологість</span>
            </div>

            <div className="card kpi">
              <span className="helper">Стан</span>
            <strong style={{ fontSize: 24 }}>
            {translateWeatherCondition(weather.condition)}
            </strong>
            <span className="helper">Погодні умови маршруту</span>
            </div>
          </div>
        ) : (
          <div className="card soft">
            <strong>Погодні дані недоступні</strong>
            <p style={{ marginTop: 6 }}>
              Похід створено без погодних даних. Аналіз ризику виконано лише
              на основі параметрів маршруту.
            </p>
          </div>
        )}
      </section>

      <section className="screen">
        <div className="screen-header">
          <div className="screen-title">
            <h2>Основна інформація</h2>
            <p>
              Короткий технічний опис походу, який зберігається у базі даних.
            </p>
          </div>

          <span className="badge badge-soft">
            {hike.experienceLevel}
          </span>
        </div>

        <div className="grid-2">
          <div className="card">
            <h3>Дати та маршрут</h3>

            <ul className="info-list">
              <li>
                <span>Дата початку</span>
                <strong>{formatDate(hike.hikeStartDate)}</strong>
              </li>

              <li>
                <span>Дата завершення</span>
                <strong>{formatDate(hike.hikeEndDate)}</strong>
              </li>

              <li>
                <span>Початковий запит локації</span>
                <strong>{hike.location}</strong>
              </li>

              <li>
                <span>Знайдена локація</span>
                <strong>{hike.resolvedLocation || "—"}</strong>
              </li>
            </ul>
          </div>

        <div className="card soft">
        <h3>Координати</h3>

        <ul className="info-list">
            <li>
            <span>Країна</span>
            <strong>{hike.country || "—"}</strong>
            </li>

            <li>
            <span>Latitude</span>
            <strong>{formatCoordinate(hike.latitude)}</strong>
            </li>

            <li>
            <span>Longitude</span>
            <strong>{formatCoordinate(hike.longitude)}</strong>
            </li>
        </ul>
        </div>
        </div>
      </section>

        <ChecklistSection hikeId={hike.id} />

        <AiRecommendationSection hikeId={hike.id} />
    </div>
  )
}

export default HikeDetailsPage