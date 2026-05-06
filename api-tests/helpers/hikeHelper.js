const api = require("../config/api")

function getValidHikePayload(overrides = {}) {
  return {
    title: "Test hike in Yaremche",
    location: "Yaremche,UA",
    hikeStartDate: "2026-05-15",
    hikeEndDate: "2026-05-16",
    distanceKm: 14.5,
    elevationGainM: 750,
    durationHours: 6.5,
    experienceLevel: "beginner",
    ...overrides,
  }
}

async function createHike(token, overrides = {}) {
  const payload = getValidHikePayload(overrides)

  const response = await api.post("/hikes", payload, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return {
    response,
    payload,
  }
}

module.exports = {
  getValidHikePayload,
  createHike,
}