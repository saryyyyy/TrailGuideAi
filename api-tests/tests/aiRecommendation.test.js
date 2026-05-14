const api = require("../config/api")
const { registerAndLoginUser } = require("../helpers/authHelper")
const { createHike } = require("../helpers/hikeHelper")

describe("AI Recommendation API", () => {
  let userOneToken
  let userTwoToken
  let hikeId
  let firstRecommendationId

  beforeAll(async () => {
    const userOne = await registerAndLoginUser()
    const userTwo = await registerAndLoginUser()

    userOneToken = userOne.token
    userTwoToken = userTwo.token

    const { response } = await createHike(userOneToken, {
      title: "AI recommendation test hike",
      location: "Yaremche,UA",
      distanceKm: 18,
      elevationGainM: 900,
      durationHours: 7,
      experienceLevel: "beginner",
    })

    expect(response.status).toBe(201)
    expect(response.data).toHaveProperty("hike")

    hikeId = response.data.hike.id
  })

  test("POST /hikes/:hikeId/ai-recommendation - should reject request without token", async () => {
    const response = await api.post(`/hikes/${hikeId}/ai-recommendation`)

    expect([401, 403]).toContain(response.status)
  })

  test("POST /hikes/:hikeId/ai-recommendation - should reject invalid hike id", async () => {
    const response = await api.post(
      "/hikes/not-a-valid-uuid/ai-recommendation",
      {},
      {
        headers: {
          Authorization: `Bearer ${userOneToken}`,
        },
      }
    )

    expect(response.status).toBe(400)
    expect(response.data).toHaveProperty("message")
    expect(response.data.message).toBe("Invalid hike id")
  })

  test("POST /hikes/:hikeId/ai-recommendation - should return 404 for unknown hike", async () => {
    const unknownHikeId = "11111111-1111-4111-8111-111111111111"

    const response = await api.post(
      `/hikes/${unknownHikeId}/ai-recommendation`,
      {},
      {
        headers: {
          Authorization: `Bearer ${userOneToken}`,
        },
      }
    )

    expect(response.status).toBe(404)
    expect(response.data).toHaveProperty("message")
    expect(response.data.message).toBe("Hike hasn't been found")
  })

  test("POST /hikes/:hikeId/ai-recommendation - should not allow generating recommendation for another user's hike", async () => {
    const response = await api.post(
      `/hikes/${hikeId}/ai-recommendation`,
      {},
      {
        headers: {
          Authorization: `Bearer ${userTwoToken}`,
        },
      }
    )

    expect(response.status).toBe(404)
    expect(response.data).toHaveProperty("message")
    expect(response.data.message).toBe("Hike hasn't been found")
  })

  test("POST /hikes/:hikeId/ai-recommendation - should generate recommendation", async () => {
    const response = await api.post(
      `/hikes/${hikeId}/ai-recommendation`,
      {},
      {
        headers: {
          Authorization: `Bearer ${userOneToken}`,
        },
      }
    )

    expect(response.status).toBe(201)
    expect(response.data).toHaveProperty("recommendation")

    const recommendation = response.data.recommendation

    expect(recommendation).toHaveProperty("id")
    expect(recommendation.hikeId).toBe(hikeId)
    expect(recommendation).toHaveProperty("content")
    expect(recommendation.content.length).toBeGreaterThan(50)
    expect(recommendation.model).toBe("mock")
    expect(recommendation.promptVersion).toBe("v1")

    expect(recommendation.content).toContain("AI recommendation test hike")

    firstRecommendationId = recommendation.id
  })

  test("GET /hikes/:hikeId/ai-recommendations - should reject request without token", async () => {
    const response = await api.get(`/hikes/${hikeId}/ai-recommendations`)

    expect([401, 403]).toContain(response.status)
  })

  test("GET /hikes/:hikeId/ai-recommendations - should reject invalid hike id", async () => {
    const response = await api.get("/hikes/not-a-valid-uuid/ai-recommendations", {
      headers: {
        Authorization: `Bearer ${userOneToken}`,
      },
    })

    expect(response.status).toBe(400)
    expect(response.data).toHaveProperty("message")
    expect(response.data.message).toBe("Invalid hike id")
  })

  test("GET /hikes/:hikeId/ai-recommendations - should not allow getting another user's recommendations", async () => {
    const response = await api.get(`/hikes/${hikeId}/ai-recommendations`, {
      headers: {
        Authorization: `Bearer ${userTwoToken}`,
      },
    })

    expect(response.status).toBe(404)
    expect(response.data).toHaveProperty("message")
    expect(response.data.message).toBe("Hike hasn't been found")
  })

  test("GET /hikes/:hikeId/ai-recommendations - should return recommendations list", async () => {
    const response = await api.get(`/hikes/${hikeId}/ai-recommendations`, {
      headers: {
        Authorization: `Bearer ${userOneToken}`,
      },
    })

    expect(response.status).toBe(200)
    expect(response.data).toHaveProperty("recommendations")
    expect(Array.isArray(response.data.recommendations)).toBe(true)
    expect(response.data.recommendations.length).toBeGreaterThan(0)

    const recommendation = response.data.recommendations.find(
      (item) => item.id === firstRecommendationId
    )

    expect(recommendation).toBeTruthy()
    expect(recommendation.hikeId).toBe(hikeId)
    expect(recommendation.content.length).toBeGreaterThan(50)
    expect(recommendation.model).toBe("mock")
    expect(recommendation.promptVersion).toBe("v1")
  })

  test("GET /hikes/:hikeId/ai-recommendations/latest - should reject request without token", async () => {
    const response = await api.get(`/hikes/${hikeId}/ai-recommendations/latest`)

    expect([401, 403]).toContain(response.status)
  })

  test("GET /hikes/:hikeId/ai-recommendations/latest - should reject invalid hike id", async () => {
    const response = await api.get("/hikes/not-a-valid-uuid/ai-recommendations/latest", {
      headers: {
        Authorization: `Bearer ${userOneToken}`,
      },
    })

    expect(response.status).toBe(400)
    expect(response.data).toHaveProperty("message")
    expect(response.data.message).toBe("Invalid hike id")
  })

  test("GET /hikes/:hikeId/ai-recommendations/latest - should return latest recommendation", async () => {
    const response = await api.get(`/hikes/${hikeId}/ai-recommendations/latest`, {
      headers: {
        Authorization: `Bearer ${userOneToken}`,
      },
    })

    expect(response.status).toBe(200)
    expect(response.data).toHaveProperty("recommendation")

    const recommendation = response.data.recommendation

    expect(recommendation.id).toBe(firstRecommendationId)
    expect(recommendation.hikeId).toBe(hikeId)
    expect(recommendation.content.length).toBeGreaterThan(50)
    expect(recommendation.model).toBe("mock")
    expect(recommendation.promptVersion).toBe("v1")
  })

  test("POST /hikes/:hikeId/ai-recommendation - should create another recommendation", async () => {
    const response = await api.post(
      `/hikes/${hikeId}/ai-recommendation`,
      {},
      {
        headers: {
          Authorization: `Bearer ${userOneToken}`,
        },
      }
    )

    expect(response.status).toBe(201)
    expect(response.data).toHaveProperty("recommendation")
    expect(response.data.recommendation.id).not.toBe(firstRecommendationId)
    expect(response.data.recommendation.hikeId).toBe(hikeId)
  })

  test("GET /hikes/:hikeId/ai-recommendations - should return multiple recommendations", async () => {
    const response = await api.get(`/hikes/${hikeId}/ai-recommendations`, {
      headers: {
        Authorization: `Bearer ${userOneToken}`,
      },
    })

    expect(response.status).toBe(200)
    expect(response.data).toHaveProperty("recommendations")
    expect(response.data.recommendations.length).toBeGreaterThanOrEqual(2)
  })

  test("GET /hikes/:hikeId/ai-recommendations/latest - should return the newest recommendation", async () => {
    const latestResponse = await api.get(`/hikes/${hikeId}/ai-recommendations/latest`, {
      headers: {
        Authorization: `Bearer ${userOneToken}`,
      },
    })

    const listResponse = await api.get(`/hikes/${hikeId}/ai-recommendations`, {
      headers: {
        Authorization: `Bearer ${userOneToken}`,
      },
    })

    expect(latestResponse.status).toBe(200)
    expect(listResponse.status).toBe(200)

    const latestFromList = listResponse.data.recommendations[0]

    expect(latestResponse.data.recommendation.id).toBe(latestFromList.id)
  })
})