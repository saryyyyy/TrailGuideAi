function buildMockRecommendation(context) {
  const { hike, weather, analysis, checklist } = context

  const requiredItems = checklist
    .filter((item) => item.isRequired)
    .map((item) => item.title)

  const completedItems = checklist
    .filter((item) => item.isCompleted)
    .map((item) => item.title)

  const warnings = analysis?.warnings || []

  const weatherPart = weather
    ? `Поточні погодні умови: температура ${weather.temperature ?? "невідомо"}°C, вітер ${weather.windSpeed ?? "невідомо"} м/с, вологість ${weather.humidity ?? "невідомо"}%, стан погоди: ${weather.condition ?? "невідомо"}.`
    : "Погодні дані недоступні, тому перед походом потрібно додатково перевірити прогноз."

  const warningsPart = warnings.length
    ? `Система виявила такі попередження: ${warnings.join(", ")}.`
    : "Критичних попереджень система не виявила."

  const requiredPart = requiredItems.length
    ? `Особливу увагу слід звернути на такі обовʼязкові пункти спорядження: ${requiredItems.join(", ")}.`
    : "Обовʼязковий список спорядження поки що не сформований."

  const completedPart = completedItems.length
    ? `Уже відмічені як підготовлені: ${completedItems.join(", ")}.`
    : "Поки що жоден пункт чек-листа не відмічено як виконаний."

  return [
    `Маршрут "${hike.title}" у локації ${hike.location} має рівень складності "${analysis?.difficulty ?? "невідомо"}" та рівень ризику "${analysis?.riskLevel ?? "невідомо"}".`,
    `Дистанція маршруту становить ${hike.distanceKm} км, набір висоти — ${hike.elevationGainM} м, орієнтовна тривалість — ${hike.durationHours} год.`,
    weatherPart,
    warningsPart,
    requiredPart,
    completedPart,
    `Рекомендація: перед виходом перевірте актуальний прогноз погоди, переконайтеся, що всі обовʼязкові речі підготовлені, а також оцініть маршрут відповідно до вашого рівня досвіду: ${hike.experienceLevel}.`,
  ].join("\n\n")
}

async function generateAiRecommendation(context) {
  // Пока используем mock.
  // Потом здесь заменим реализацию на настоящий AI API.
  const content = buildMockRecommendation(context)

  return {
    content,
    model: "mock",
    promptVersion: "v1",
  }
}

module.exports = {
  generateAiRecommendation,
}