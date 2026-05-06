const api = require("../config/api")
const { registerAndLoginUser } = require("../helpers/authHelper")
const { getValidHikePayload } = require("../helpers/hikeHelper")

describe("Hikes API - validation", () => {
  let token

  beforeAll(async () => {
    const auth = await registerAndLoginUser()
    token = auth.token
  })

  async function postHike(payload) {
    return api.post("/hikes", payload, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
  }

  test("POST /hikes - should reject missing title", async () => {
    const response = await postHike(getValidHikePayload({ title: "" }))

    expect(response.status).toBe(400)
    expect(response.data).toHaveProperty("message")
  })

  test("POST /hikes - should reject missing location", async () => {
    const response = await postHike(getValidHikePayload({ location: "" }))

    expect(response.status).toBe(400)
    expect(response.data).toHaveProperty("message")
  })

  test("POST /hikes - should reject invalid location", async () => {
    const response = await postHike(getValidHikePayload({
      location: "zzzzzzzzzzunknownplace",
    }))

    expect(response.status).toBe(400)
    expect(response.data).toHaveProperty("message")
  })

  test("POST /hikes - should reject invalid start date", async () => {
    const response = await postHike(getValidHikePayload({
      hikeStartDate: "not-a-date",
    }))

    expect(response.status).toBe(400)
    expect(response.data).toHaveProperty("message")
  })

  test("POST /hikes - should reject invalid end date", async () => {
    const response = await postHike(getValidHikePayload({
      hikeEndDate: "not-a-date",
    }))

    expect(response.status).toBe(400)
    expect(response.data).toHaveProperty("message")
  })

  test("POST /hikes - should reject end date earlier than start date", async () => {
    const response = await postHike(getValidHikePayload({
      hikeStartDate: "2026-05-16",
      hikeEndDate: "2026-05-15",
    }))

    expect(response.status).toBe(400)
    expect(response.data.message).toBe("Hike end date cannot be earlier than start date")
  })

  test("POST /hikes - should reject zero distance", async () => {
    const response = await postHike(getValidHikePayload({
      distanceKm: 0,
    }))

    expect(response.status).toBe(400)
    expect(response.data.message).toBe("Distance and duration must be greater than 0")
  })

  test("POST /hikes - should reject negative distance", async () => {
    const response = await postHike(getValidHikePayload({
      distanceKm: -5,
    }))

    expect(response.status).toBe(400)
  })

  test("POST /hikes - should reject zero duration", async () => {
    const response = await postHike(getValidHikePayload({
      durationHours: 0,
    }))

    expect(response.status).toBe(400)
  })

  test("POST /hikes - should reject negative elevation", async () => {
    const response = await postHike(getValidHikePayload({
      elevationGainM: -100,
    }))

    expect(response.status).toBe(400)
    expect(response.data.message).toBe("Elevation gain cannot be negative")
  })

  test("POST /hikes - should reject invalid experience level", async () => {
    const response = await postHike(getValidHikePayload({
      experienceLevel: "expert",
    }))

    expect(response.status).toBe(400)
    expect(response.data.message).toBe("Invalid experience level")
  })
})