require("dotenv").config()

const axios = require("axios")

const API_URL = process.env.API_URL || "http://localhost:5000/api"

const api = axios.create({
  baseURL: API_URL,
  validateStatus: () => true,
})

describe("TrailGuide API - Hikes flow", () => {
  let token = null
  let createdHikeId = null

  const testUser = {
    email: `test_${Date.now()}@example.com`,
    password: "TestPassword123!",
  }

  const validHikePayload = {
    title: "Test hike in Yaremche",
    location: "Yaremche,UA",
    hikeStartDate: "2026-05-15",
    hikeEndDate: "2026-05-16",
    distanceKm: 14.5,
    elevationGainM: 750,
    durationHours: 6.5,
    experienceLevel: "beginner",
  }

  test("POST /auth/register - should register user", async () => {
    const response = await api.post("/auth/register", testUser)

    expect(response.status).toBe(201)
    expect(response.data).toHaveProperty("user")
    expect(response.data).toHaveProperty("token")
    expect(response.data.user.email).toBe(testUser.email)

    token = response.data.token
  })

  test("POST /auth/login - should login user", async () => {
    const response = await api.post("/auth/login", testUser)

    expect(response.status).toBe(200)
    expect(response.data).toHaveProperty("user")
    expect(response.data).toHaveProperty("token")
    expect(response.data.user.email).toBe(testUser.email)

    token = response.data.token
  })

  test("POST /hikes - should reject request without token", async () => {
    const response = await api.post("/hikes", validHikePayload)

    expect([401, 403]).toContain(response.status)
  })

  test("POST /hikes - should reject invalid payload", async () => {
    const response = await api.post(
      "/hikes",
      {
        title: "",
        location: "",
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    expect(response.status).toBe(400)
    expect(response.data).toHaveProperty("message")
  })

  test("POST /hikes - should reject invalid dates", async () => {
    const response = await api.post(
      "/hikes",
      {
        ...validHikePayload,
        hikeStartDate: "2026-05-16",
        hikeEndDate: "2026-05-15",
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    expect(response.status).toBe(400)
    expect(response.data.message).toBe("Hike end date cannot be earlier than start date")
  })

  test("POST /hikes - should reject negative elevation", async () => {
    const response = await api.post(
      "/hikes",
      {
        ...validHikePayload,
        elevationGainM: -100,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    expect(response.status).toBe(400)
    expect(response.data.message).toBe("Elevation gain cannot be negative")
  })

  test("POST /hikes - should reject invalid experience level", async () => {
    const response = await api.post(
      "/hikes",
      {
        ...validHikePayload,
        experienceLevel: "professional",
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    expect(response.status).toBe(400)
    expect(response.data.message).toBe("Invalid experience level")
  })

  test("POST /hikes - should create hike with weather and analysis", async () => {
    const response = await api.post("/hikes", validHikePayload, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    expect(response.status).toBe(201)

    expect(response.data).toHaveProperty("hike")
    expect(response.data).toHaveProperty("analysis")

    expect(response.data.hike).toHaveProperty("id")
    expect(response.data.hike.title).toBe(validHikePayload.title)
    expect(response.data.hike.location).toBe(validHikePayload.location)
    expect(response.data.hike).toHaveProperty("resolvedLocation")
    expect(response.data.hike).toHaveProperty("latitude")
    expect(response.data.hike).toHaveProperty("longitude")

    expect(response.data.analysis).toHaveProperty("difficulty")
    expect(response.data.analysis).toHaveProperty("riskLevel")
    expect(response.data.analysis).toHaveProperty("warnings")

    expect(["low", "medium", "high"]).toContain(response.data.analysis.difficulty)
    expect(["low", "medium", "high"]).toContain(response.data.analysis.riskLevel)
    expect(Array.isArray(response.data.analysis.warnings)).toBe(true)

    // Weather can be null if OpenWeather is unavailable,
    // but if it exists, it should have the expected shape.
    if (response.data.weather) {
      expect(response.data.weather).toHaveProperty("temperature")
      expect(response.data.weather).toHaveProperty("windSpeed")
      expect(response.data.weather).toHaveProperty("humidity")
      expect(response.data.weather).toHaveProperty("condition")
      expect(response.data.weather.source).toBe("OpenWeather")
    }

    createdHikeId = response.data.hike.id
  })

  test("GET /hikes - should return my hikes", async () => {
    const response = await api.get("/hikes", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    expect(response.status).toBe(200)
    expect(response.data).toHaveProperty("hikes")
    expect(Array.isArray(response.data.hikes)).toBe(true)

    const createdHike = response.data.hikes.find((hike) => hike.id === createdHikeId)

    expect(createdHike).toBeTruthy()
    expect(createdHike).toHaveProperty("HikeAnalysis")

    if (createdHike.HikeWeather) {
      expect(createdHike.HikeWeather).toHaveProperty("temperature")
    }
  })

  test("GET /hikes/:id - should return hike by id with analysis and weather", async () => {
    const response = await api.get(`/hikes/${createdHikeId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    expect(response.status).toBe(200)
    expect(response.data).toHaveProperty("hike")

    expect(response.data.hike.id).toBe(createdHikeId)
    expect(response.data.hike).toHaveProperty("HikeAnalysis")

    expect(response.data.hike.HikeAnalysis).toHaveProperty("difficulty")
    expect(response.data.hike.HikeAnalysis).toHaveProperty("riskLevel")
    expect(response.data.hike.HikeAnalysis).toHaveProperty("warnings")
  })

  test("GET /hikes/:id - should return 404 for unknown hike", async () => {
    const response = await api.get("/hikes/00000000-0000-0000-0000-000000000000", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    expect(response.status).toBe(404)
  })

  test("PUT /hikes/:id - should update hike and recalculate analysis", async () => {
    const updatedPayload = {
      ...validHikePayload,
      title: "Updated difficult hike",
      distanceKm: 25,
      elevationGainM: 1300,
      durationHours: 10,
      experienceLevel: "beginner",
      status: "started",
    }

    const response = await api.put(`/hikes/${createdHikeId}`, updatedPayload, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    expect(response.status).toBe(200)

    expect(response.data).toHaveProperty("hike")
    expect(response.data).toHaveProperty("analysis")

    expect(response.data.hike.title).toBe(updatedPayload.title)
    expect(response.data.hike.status).toBe("started")

    expect(response.data.analysis.difficulty).toBe("high")
    expect(["medium", "high"]).toContain(response.data.analysis.riskLevel)
    expect(Array.isArray(response.data.analysis.warnings)).toBe(true)
    expect(response.data.analysis.warnings.length).toBeGreaterThan(0)
  })

  test("PUT /hikes/:id - should reject invalid status", async () => {
    const response = await api.put(
      `/hikes/${createdHikeId}`,
      {
        ...validHikePayload,
        status: "archived",
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    expect(response.status).toBe(400)
    expect(response.data.message).toBe("Invalid hike status")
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

  test("GET /hikes - should not include deleted hike", async () => {
    const response = await api.get("/hikes", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    expect(response.status).toBe(200)

    const deletedHike = response.data.hikes.find((hike) => hike.id === createdHikeId)

    expect(deletedHike).toBeUndefined()
  })
  
  test("GET /locations/search - should return locations", async () => {
  const response = await api.get("/locations/search?query=Yaremche", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  expect(response.status).toBe(200)
  expect(response.data).toHaveProperty("locations")
  expect(Array.isArray(response.data.locations)).toBe(true)
  expect(response.data.locations.length).toBeGreaterThan(0)

  const firstLocation = response.data.locations[0]

  expect(firstLocation).toHaveProperty("name")
  expect(firstLocation).toHaveProperty("country")
  expect(firstLocation).toHaveProperty("lat")
  expect(firstLocation).toHaveProperty("lon")
  expect(firstLocation).toHaveProperty("label")
})
})

