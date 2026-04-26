function calculateDifficulty(hike) {
  let score = 0

  if (hike.distanceKm > 15) {
    score += 2
  } else if (hike.distanceKm > 8) {
    score += 1
  }

  if (hike.elevationGainM > 1000) {
    score += 2
  } else if (hike.elevationGainM > 500) {
    score += 1
  }

  if (hike.durationHours > 8) {
    score += 2
  } else if (hike.durationHours > 4) {
    score += 1
  }

  if (hike.experienceLevel === "beginner") {
    score += 1
  }

  if (score <= 2) return "low"
  if (score <= 4) return "medium"
  return "high"
}

function calculateRisk(hike, difficulty) {
  let score = 0
  const warnings = []

  if (difficulty === "medium") {
    score += 1
  }

  if (difficulty === "high") {
    score += 2
    warnings.push("Route has high difficulty")
  }

  if (hike.distanceKm > 20) {
    score += 1
    warnings.push("Long distance")
  }

  if (hike.elevationGainM > 1000) {
    score += 1
    warnings.push("High elevation gain")
  }

  if (hike.durationHours > 8) {
    score += 1
    warnings.push("Long hike duration")
  }

  if (hike.experienceLevel === "beginner" && difficulty !== "low") {
    score += 1
    warnings.push("Route may be difficult for beginners")
  }

  if (score <= 1) {
    return {
      riskLevel: "low",
      warnings,
    }
  }

  if (score <= 3) {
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

function analyzeHike(hike) {
  const difficulty = calculateDifficulty(hike)
  const { riskLevel, warnings } = calculateRisk(hike, difficulty)

  return {
    difficulty,
    riskLevel,
    warnings,
  }
}

module.exports = {
  analyzeHike,
}