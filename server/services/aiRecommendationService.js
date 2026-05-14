const axios = require("axios")

const AI_PROVIDER = process.env.AI_PROVIDER || "mock"
const GEMINI_API_KEY = process.env.GEMINI_API_KEY
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash"
const AI_RECOMMENDATION_LANGUAGE = process.env.AI_RECOMMENDATION_LANGUAGE || "uk"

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

function getLanguageInstruction(language) {
  if (language === "ru") {
    return "Write the recommendation in Russian."
  }

  if (language === "en") {
    return "Write the recommendation in English."
  }

  return "Write the recommendation in Ukrainian."
}

function buildGeminiPrompt(context) {
  return `
You are TrailGuide AI, a hiking preparation assistant.

Your task:
Generate a practical hiking preparation recommendation based only on the provided hike context.

Rules:
- Do not invent weather, route parameters, dates, risks, or checklist items.
- Do not change the calculated difficulty or risk level.
- Do not say that the route is completely safe.
- Explain the system-calculated risk and difficulty in a useful way.
- Focus on preparation, safety, equipment, weather awareness, and checklist completion.
- Use 4 to 6 short paragraphs.
- Keep the full answer between 180 and 350 words.
- The answer must be complete and must not end mid-sentence.
- Avoid overly dramatic language.
- ${getLanguageInstruction(AI_RECOMMENDATION_LANGUAGE)}

Hike context:
${JSON.stringify(context, null, 2)}
`
}

function extractGeminiText(responseData) {
  const candidate = responseData?.candidates?.[0]
  const parts = candidate?.content?.parts || []

  const text = parts
    .map((part) => part.text)
    .filter(Boolean)
    .join("\n")
    .trim()

  return text
}

function extractGeminiText(responseData) {
  const candidate = responseData?.candidates?.[0]

  if (!candidate) {
    throw new Error("Gemini returned no candidates")
  }

  const finishReason = candidate.finishReason

  if (finishReason && finishReason !== "STOP") {
    throw new Error(`Gemini generation stopped with reason: ${finishReason}`)
  }

  const parts = candidate?.content?.parts || []

  const text = parts
    .map((part) => part.text)
    .filter(Boolean)
    .join("\n")
    .trim()

  if (!text) {
    throw new Error("Gemini returned empty text")
  }

  return text
}

async function generateGeminiRecommendation(context) {
  if (!GEMINI_API_KEY) {
    throw new Error("Gemini API key is missing")
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`

  const response = await axios.post(
    url,
    {
      contents: [
        {
          role: "user",
          parts: [
            {
              text: buildGeminiPrompt(context),
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.35,
        topP: 0.85,
        maxOutputTokens: 2048,
        thinkingConfig: {
          thinkingBudget: 0,
        },
      },
    },
    {
      params: {
        key: GEMINI_API_KEY,
      },
      headers: {
        "Content-Type": "application/json",
      },
      timeout: 45000,
    }
  )

  const content = extractGeminiText(response.data)

  return {
    content,
    model: GEMINI_MODEL,
    promptVersion: "v1",
  }
}

async function generateAiRecommendation(context) {
  if (AI_PROVIDER === "gemini") {
    return generateGeminiRecommendation(context)
  }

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