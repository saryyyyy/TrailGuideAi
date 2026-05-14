function buildHikeAiContext(hike) {
  const plainHike = hike.get ? hike.get({ plain: true }) : hike

  const analysis = plainHike.HikeAnalysis || null
  const weather = plainHike.HikeWeather || null
  const checklist = plainHike.ChecklistItems || []

  return {
    hike: {
      title: plainHike.title,
      location: plainHike.resolvedLocation || plainHike.location,
      country: plainHike.country,
      hikeStartDate: plainHike.hikeStartDate,
      hikeEndDate: plainHike.hikeEndDate,
      distanceKm: plainHike.distanceKm,
      elevationGainM: plainHike.elevationGainM,
      durationHours: plainHike.durationHours,
      experienceLevel: plainHike.experienceLevel,
      status: plainHike.status,
    },

    weather: weather
      ? {
          temperature: weather.temperature,
          windSpeed: weather.windSpeed,
          precipitationProbability: weather.precipitationProbability,
          humidity: weather.humidity,
          condition: weather.condition,
          source: weather.source,
        }
      : null,

    analysis: analysis
      ? {
          difficulty: analysis.difficulty,
          riskLevel: analysis.riskLevel,
          warnings: analysis.warnings || [],
        }
      : null,

    checklist: checklist.map((item) => ({
      title: item.title,
      reason: item.reason,
      category: item.category,
      source: item.source,
      isRequired: item.isRequired,
      isCompleted: item.isCompleted,
    })),
  }
}

module.exports = {
  buildHikeAiContext,
}