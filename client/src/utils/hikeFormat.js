export const getAnalysisFromHike = (hike) => {
  return hike?.HikeAnalysis || hike?.analysis || hike?.hikeAnalysis || null
}

export const getWeatherFromHike = (hike) => {
  return hike?.HikeWeather || hike?.weather || hike?.hikeWeather || null
}

export const getDifficultyLabel = (difficulty) => {
  if (difficulty === "low") return "Низька"
  if (difficulty === "medium") return "Середня"
  if (difficulty === "high") return "Висока"
  return "Не визначено"
}

export const getRiskLabel = (riskLevel) => {
  if (riskLevel === "low") return "Низький"
  if (riskLevel === "medium") return "Середній"
  if (riskLevel === "high") return "Високий"
  return "Не визначено"
}

export const getRiskBadgeClass = (riskLevel) => {
  if (riskLevel === "high") return "badge-danger"
  if (riskLevel === "medium") return "badge-warn"
  return "badge-soft"
}

export const formatDate = (date) => {
  if (!date) return "—"

  return new Date(date).toLocaleDateString("uk-UA", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

export const translateWarning = (warning) => {
  const warnings = {
    "Route has high difficulty": "Маршрут має високу складність",
    "Long distance": "Велика дистанція маршруту",
    "High elevation gain": "Значний набір висоти",
    "Long hike duration": "Тривала тривалість походу",
    "Route may be difficult for beginners": "Маршрут може бути складним для початківців",
    "Very low temperature": "Дуже низька температура",
    "Low temperature": "Низька температура",
    "High temperature": "Висока температура",
    "Very strong wind": "Дуже сильний вітер",
    "Strong wind": "Сильний вітер",
    "High humidity": "Висока вологість",
    "Rainy or stormy weather": "Дощова або грозова погода",
    "Snowy weather": "Сніжна погода",
    "Reduced visibility": "Знижена видимість",
  }

  return warnings[warning] || warning
}

export const translateWeatherCondition = (condition) => {
  if (!condition) return "—"

  const normalized = condition.toLowerCase()

  const conditions = {
    clear: "Ясно",
    clouds: "Хмарно",
    rain: "Дощ",
    drizzle: "Мряка",
    thunderstorm: "Гроза",
    snow: "Сніг",
    mist: "Туман",
    fog: "Туман",
    haze: "Імла",
  }

  return conditions[normalized] || condition
}

export const formatCoordinate = (value) => {
  if (value === null || value === undefined) return "—"
  return Number(value).toFixed(5)
}

export const getStatusLabel = (status) => {
  const statuses = {
    preparing: "Підготовка",
    started: "Розпочато",
    finished: "Завершено",
    deleted: "Видалено",
  }

  return statuses[status] || status || "Не визначено"
}

export const getStatusBadgeClass = (status) => {
  if (status === "finished") return "badge-soft"
  if (status === "started") return "badge-warn"
  if (status === "deleted") return "badge-danger"
  return "badge-soft"
}