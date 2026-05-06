const api = require("../config/api")
const { registerAndLoginUser } = require("../helpers/authHelper")
const { createHike, getValidHikePayload } = require("../helpers/hikeHelper")

describe("Hikes API - security and ownership", () => {
  let userOneToken
  let userTwoToken
  let userOneHikeId

  beforeAll(async () => {
    const userOne = await registerAndLoginUser()
    const userTwo = await registerAndLoginUser()

    userOneToken = userOne.token
    userTwoToken = userTwo.token

    const { response } = await createHike(userOneToken, {
      title: "Private hike of user one",
    })

    expect(response.status).toBe(201)

    userOneHikeId = response.data.hike.id
  })

  test("GET /hikes/:id - user should not access another user's hike", async () => {
    const response = await api.get(`/hikes/${userOneHikeId}`, {
      headers: {
        Authorization: `Bearer ${userTwoToken}`,
      },
    })

    expect(response.status).toBe(404)
  })

  test("PUT /hikes/:id - user should not update another user's hike", async () => {
    const response = await api.put(
      `/hikes/${userOneHikeId}`,
      getValidHikePayload({
        title: "Hacked title",
      }),
      {
        headers: {
          Authorization: `Bearer ${userTwoToken}`,
        },
      }
    )

    expect(response.status).toBe(404)
  })

  test("DELETE /hikes/:id - user should not delete another user's hike", async () => {
    const response = await api.delete(`/hikes/${userOneHikeId}`, {
      headers: {
        Authorization: `Bearer ${userTwoToken}`,
      },
    })

    expect(response.status).toBe(404)
  })

  test("GET /hikes - user should see only own hikes", async () => {
    const response = await api.get("/hikes", {
      headers: {
        Authorization: `Bearer ${userTwoToken}`,
      },
    })

    expect(response.status).toBe(200)
    expect(Array.isArray(response.data.hikes)).toBe(true)

    const forbiddenHike = response.data.hikes.find((hike) => hike.id === userOneHikeId)

    expect(forbiddenHike).toBeUndefined()
  })

  test("GET /hikes/:id - should reject request without token", async () => {
    const response = await api.get(`/hikes/${userOneHikeId}`)

    expect([401, 403]).toContain(response.status)
  })

  test("GET /hikes - should reject request without token", async () => {
    const response = await api.get("/hikes")

    expect([401, 403]).toContain(response.status)
  })

  test("PUT /hikes/:id - should reject request without token", async () => {
    const response = await api.put(`/hikes/${userOneHikeId}`, getValidHikePayload())

    expect([401, 403]).toContain(response.status)
  })

  test("DELETE /hikes/:id - should reject request without token", async () => {
    const response = await api.delete(`/hikes/${userOneHikeId}`)

    expect([401, 403]).toContain(response.status)
  })
})