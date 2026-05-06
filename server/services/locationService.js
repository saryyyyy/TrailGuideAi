const axios = require("axios")

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY

async function searchLocations(query, limit = 5) {
  if (!OPENWEATHER_API_KEY) {
    throw new Error("OpenWeather API key is missing")
  }

  if (!query || !query.trim()) {
    throw new Error("Location query is required")
  }

  const response = await axios.get("http://api.openweathermap.org/geo/1.0/direct", {
    params: {
      q: query,
      limit,
      appid: OPENWEATHER_API_KEY,
    },
  })

  return response.data.map((item) => ({
    name: item.name,
    country: item.country || null,
    state: item.state || null,
    lat: item.lat,
    lon: item.lon,
    label: [item.name, item.state, item.country].filter(Boolean).join(", "),
  }))
}

async function resolveLocation(query) {
  const locations = await searchLocations(query, 1)

  if (!locations.length) {
    throw new Error("Location hasn't been found")
  }

  return locations[0]
}

module.exports = {
  searchLocations,
  resolveLocation,
}