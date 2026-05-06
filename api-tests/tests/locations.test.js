const api = require("../config/api")
const { registerAndLoginUser } = require("../helpers/authHelper")

describe("Locations API", () => {
  let token

  beforeAll(async () => {
    const auth = await registerAndLoginUser()
    token = auth.token
  })

  test("GET /locations/search - should reject request without token", async () => {
    const response = await api.get("/locations/search?query=Yaremche")

    expect([401, 403]).toContain(response.status)
  })

  test("GET /locations/search - should reject empty query", async () => {
    const response = await api.get("/locations/search", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    expect(response.status).toBe(400)
    expect(response.data).toHaveProperty("message")
  })

  test("GET /locations/search - should return locations for valid query", async () => {
    const response = await api.get("/locations/search?query=Yaremche", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    expect(response.status).toBe(200)
    expect(response.data).toHaveProperty("locations")
    expect(Array.isArray(response.data.locations)).toBe(true)
    expect(response.data.locations.length).toBeGreaterThan(0)

    const location = response.data.locations[0]

    expect(location).toHaveProperty("name")
    expect(location).toHaveProperty("country")
    expect(location).toHaveProperty("lat")
    expect(location).toHaveProperty("lon")
    expect(location).toHaveProperty("label")
  })

  test("GET /locations/search - should return array for unknown location", async () => {
    const response = await api.get("/locations/search?query=zzzzzzzzzzunknownplace", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    expect(response.status).toBe(200)
    expect(response.data).toHaveProperty("locations")
    expect(Array.isArray(response.data.locations)).toBe(true)
  })
})