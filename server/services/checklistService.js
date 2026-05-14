function generateChecklist(hike, weather = null, analysis = null) {
  const checklist = []

  const addItem = ({
    title,
    reason,
    category,
    isRequired = true,
  }) => {
    const alreadyExists = checklist.find(
      item => item.title.toLowerCase() === title.toLowerCase()
    )

    if (alreadyExists) {
      return
    }

    checklist.push({
      title,
      reason,
      category,
      source: "system",
      isRequired,
      isCompleted: false,
    })
  }

  // -----------------------------
  // BASIC ITEMS
  // -----------------------------

  addItem({
    title: "Water",
    reason: "Hydration is required for any hike",
    category: "food",
  })

  addItem({
    title: "Phone",
    reason: "Required for communication and navigation",
    category: "navigation",
  })

  addItem({
    title: "Power bank",
    reason: "Recommended in case phone battery runs out",
    category: "navigation",
  })

  addItem({
    title: "First aid kit",
    reason: "Basic safety equipment",
    category: "safety",
  })

  // -----------------------------
  // DISTANCE
  // -----------------------------

  if (hike.distanceKm >= 10) {
    addItem({
      title: "Extra water",
      reason: "Long distance hike",
      category: "food",
    })

    addItem({
      title: "Snacks",
      reason: "Additional energy required",
      category: "food",
    })
  }

  // -----------------------------
  // ELEVATION
  // -----------------------------

  if (hike.elevationGainM >= 700) {
    addItem({
      title: "Trekking poles",
      reason: "Recommended for steep elevation gain",
      category: "safety",
    })
  }

  // -----------------------------
  // DURATION
  // -----------------------------

  if (hike.durationHours >= 6) {
    addItem({
      title: "Headlamp",
      reason: "Long hikes may finish after dark",
      category: "safety",
    })
  }

  // -----------------------------
  // EXPERIENCE
  // -----------------------------

  if (hike.experienceLevel === "beginner") {
    addItem({
      title: "Offline map",
      reason: "Recommended for beginner hikers",
      category: "navigation",
    })
  }

  // -----------------------------
  // WEATHER
  // -----------------------------

  if (weather) {

    if (weather.temperature <= 10) {
      addItem({
        title: "Warm clothes",
        reason: "Low temperature expected",
        category: "clothing",
      })
    }

    if (
      weather.weatherMain &&
      weather.weatherMain.toLowerCase().includes("rain")
    ) {
      addItem({
        title: "Raincoat",
        reason: "Rain expected during hike",
        category: "weather",
      })
    }

    if (weather.windSpeed >= 10) {
      addItem({
        title: "Windproof jacket",
        reason: "Strong wind expected",
        category: "weather",
      })
    }
  }

  // -----------------------------
  // RISK ANALYSIS
  // -----------------------------

  if (analysis) {

    if (analysis.riskLevel === "high") {
      addItem({
        title: "Emergency blanket",
        reason: "High risk route",
        category: "safety",
      })
    }

    if (analysis.difficulty === "high") {
      addItem({
        title: "GPS navigator",
        reason: "High difficulty route",
        category: "navigation",
      })
    }
  }

  return checklist
}

module.exports = {
  generateChecklist,
}