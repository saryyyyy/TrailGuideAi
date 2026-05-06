function calculateDifficulty(hike) {
  let score = 0

  if (Number(hike.distanceKm) > 15) {
    score += 2
  } else if (Number(hike.distanceKm) > 8) {
    score += 1
  }

  if (Number(hike.elevationGainM) > 1000) {
    score += 2
  } else if (Number(hike.elevationGainM) > 500) {
    score += 1
  }

  if (Number(hike.durationHours) > 8) {
    score += 2
  } else if (Number(hike.durationHours) > 4) {
    score += 1
  }

  if (hike.experienceLevel === "beginner") {
    score += 1
  }

  if (score <= 2) return "low"
  if (score <= 4) return "medium"
  return "high"
}

function calculateRisk(hike, difficulty, weather = null) {
  let score = 0
  const warnings = []

  if (difficulty === "medium") {
    score += 1
  }

  if (difficulty === "high") {
    score += 2
    warnings.push("Route has high difficulty")
  }

  if (Number(hike.distanceKm) > 20) {
    score += 1
    warnings.push("Long distance")
  }

  if (Number(hike.elevationGainM) > 1000) {
    score += 1
    warnings.push("High elevation gain")
  }

  if (Number(hike.durationHours) > 8) {
    score += 1
    warnings.push("Long hike duration")
  }

  if (hike.experienceLevel === "beginner" && difficulty !== "low") {
    score += 1
    warnings.push("Route may be difficult for beginners")
  }

  if (weather) {
    const temperature = Number(weather.temperature)
    const windSpeed = Number(weather.windSpeed)
    const humidity = Number(weather.humidity)
    const precipitationProbability = Number(weather.precipitationProbability)
    const condition = weather.condition ? String(weather.condition).toLowerCase() : ""

    if (!Number.isNaN(temperature)) {
      if (temperature < 0) {
        score += 3
        warnings.push("Very low temperature")
      } else if (temperature < 5) {
        score += 2
        warnings.push("Low temperature")
      } else if (temperature > 30) {
        score += 2
        warnings.push("High temperature")
      }
    }

    if (!Number.isNaN(windSpeed)) {
      if (windSpeed >= 15) {
        score += 3
        warnings.push("Very strong wind")
      } else if (windSpeed >= 10) {
        score += 2
        warnings.push("Strong wind")
      }
    }

    if (!Number.isNaN(precipitationProbability)) {
      if (precipitationProbability >= 70) {
        score += 2
        warnings.push("High precipitation probability")
      } else if (precipitationProbability >= 40) {
        score += 1
        warnings.push("Possible precipitation")
      }
    }

    if (!Number.isNaN(humidity) && humidity >= 85) {
      score += 1
      warnings.push("High humidity")
    }

    if (
      condition.includes("rain") ||
      condition.includes("drizzle") ||
      condition.includes("thunderstorm")
    ) {
      score += 2
      warnings.push("Rainy or stormy weather")
    }

    if (
      condition.includes("snow") ||
      condition.includes("sleet")
    ) {
      score += 2
      warnings.push("Snowy weather")
    }

    if (
      condition.includes("fog") ||
      condition.includes("mist") ||
      condition.includes("haze")
    ) {
      score += 1
      warnings.push("Reduced visibility")
    }
  }

  if (score <= 2) {
    return {
      riskLevel: "low",
      warnings,
    }
  }

  if (score <= 5) {
    return {
      riskLevel: "medium",
      warnings,
    }
  }

  return {
    riskLevel: "high",
    warnings,
  }
}

function analyzeHike(hike, weather = null) {
  const difficulty = calculateDifficulty(hike)
  const { riskLevel, warnings } = calculateRisk(hike, difficulty, weather)

  return {
    difficulty,
    riskLevel,
    warnings,
  }
}

module.exports = {
  analyzeHike,
}