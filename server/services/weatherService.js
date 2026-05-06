const axios = require("axios")

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY

async function getCurrentWeatherByCoordinates(latitude, longitude) {
  if (!OPENWEATHER_API_KEY) {
    throw new Error("OpenWeather API key is missing")
  }

  const response = await axios.get("https://api.openweathermap.org/data/2.5/weather", {
    params: {
      lat: latitude,
      lon: longitude,
      appid: OPENWEATHER_API_KEY,
      units: "metric",
    },
  })

  const data = response.data

  return {
    temperature: data.main?.temp ?? null,
    windSpeed: data.wind?.speed ?? null,
    precipitationProbability: null,
    humidity: data.main?.humidity ?? null,
    condition: data.weather?.[0]?.main ?? null,
    source: "OpenWeather",
  }
}

async function getWeatherForHike(hike) {
  if (!hike.latitude || !hike.longitude) {
    throw new Error("Hike coordinates are missing")
  }

  return getCurrentWeatherByCoordinates(hike.latitude, hike.longitude)
}

module.exports = {
  getWeatherForHike,
}