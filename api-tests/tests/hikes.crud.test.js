const api = require("../config/api")
const { registerAndLoginUser } = require("../helpers/authHelper")
const { getValidHikePayload, createHike } = require("../helpers/hikeHelper")

describe("Hikes API - CRUD", () => {
  let token
  let createdHikeId

  beforeAll(async () => {
    const auth = await registerAndLoginUser()
    token = auth.token
  })

  test("POST /hikes - should create hike with location, weather and analysis", async () => {
    const { response, payload } = await createHike(token)

    expect(response.status).toBe(201)

    expect(response.data).toHaveProperty("hike")
    expect(response.data).toHaveProperty("analysis")
    expect(response.data).toHaveProperty("weather")

    const hike = response.data.hike
    const analysis = response.data.analysis
    const weather = response.data.weather

    expect(hike).toHaveProperty("id")
    expect(hike.title).toBe(payload.title)
    expect(hike.location).toBe(payload.location)
    expect(hike).toHaveProperty("resolvedLocation")
    expect(hike).toHaveProperty("country")
    expect(hike).toHaveProperty("latitude")
    expect(hike).toHaveProperty("longitude")
    expect(hike.status).toBe("preparing")

    expect(["low", "medium", "high"]).toContain(analysis.difficulty)
    expect(["low", "medium", "high"]).toContain(analysis.riskLevel)
    expect(Array.isArray(analysis.warnings)).toBe(true)

    if (weather) {
      expect(weather).toHaveProperty("temperature")
      expect(weather).toHaveProperty("windSpeed")
      expect(weather).toHaveProperty("humidity")
      expect(weather).toHaveProperty("condition")
      expect(weather.source).toBe("OpenWeather")
    }

    createdHikeId = hike.id
  })

  test("GET /hikes - should return list of user hikes", async () => {
    const response = await api.get("/hikes", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    expect(response.status).toBe(200)
    expect(response.data).toHaveProperty("hikes")
    expect(Array.isArray(response.data.hikes)).toBe(true)

    const hike = response.data.hikes.find((item) => item.id === createdHikeId)

    expect(hike).toBeTruthy()
    expect(hike).toHaveProperty("HikeAnalysis")
    expect(hike).toHaveProperty("HikeWeather")
  })

  test("GET /hikes/:id - should return hike by id", async () => {
    const response = await api.get(`/hikes/${createdHikeId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    expect(response.status).toBe(200)
    expect(response.data).toHaveProperty("hike")
    expect(response.data.hike.id).toBe(createdHikeId)
    expect(response.data.hike).toHaveProperty("HikeAnalysis")
    expect(response.data.hike).toHaveProperty("HikeWeather")
  })

  test("PUT /hikes/:id - should update hike and recalculate analysis", async () => {
    const updatedPayload = getValidHikePayload({
      title: "Updated hard hike",
      distanceKm: 25,
      elevationGainM: 1300,
      durationHours: 10,
      experienceLevel: "beginner",
      status: "started",
    })

    const response = await api.put(`/hikes/${createdHikeId}`, updatedPayload, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    expect(response.status).toBe(200)

    expect(response.data).toHaveProperty("hike")
    expect(response.data).toHaveProperty("analysis")
    expect(response.data).toHaveProperty("weather")

    expect(response.data.hike.title).toBe("Updated hard hike")
    expect(response.data.hike.status).toBe("started")

    expect(response.data.analysis.difficulty).toBe("high")
    expect(["medium", "high"]).toContain(response.data.analysis.riskLevel)
    expect(response.data.analysis.warnings.length).toBeGreaterThan(0)
  })

  test("PUT /hikes/:id - should update location coordinates when location changes", async () => {
    const updatedPayload = getValidHikePayload({
      title: "Updated location hike",
      location: "Kyiv,UA",
      status: "preparing",
    })

    const response = await api.put(`/hikes/${createdHikeId}`, updatedPayload, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    expect(response.status).toBe(200)

    expect(response.data.hike.location).toBe("Kyiv,UA")
    expect(response.data.hike.resolvedLocation).toContain("Kyiv")
    expect(response.data.hike.country).toBe("UA")
    expect(response.data.hike.latitude).toBeTruthy()
    expect(response.data.hike.longitude).toBeTruthy()
  })

  test("DELETE /hikes/:id - should soft delete hike", async () => {
    const response = await api.delete(`/hikes/${createdHikeId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    expect(response.status).toBe(200)
    expect(response.data.message).toBe("Hike has been deleted")
  })

  test("GET /hikes/:id - should not return deleted hike", async () => {
    const response = await api.get(`/hikes/${createdHikeId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    expect(response.status).toBe(404)
  })
})