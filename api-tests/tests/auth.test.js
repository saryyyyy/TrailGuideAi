const api = require("../config/api")
const { createTestUserData } = require("../helpers/authHelper")

describe("Auth API", () => {
  test("POST /auth/register - should register a new user", async () => {
    const userData = createTestUserData()

    const response = await api.post("/auth/register", userData)

    expect(response.status).toBe(201)
    expect(response.data).toHaveProperty("user")
    expect(response.data).toHaveProperty("token")
    expect(response.data.user).toHaveProperty("id")
    expect(response.data.user.email).toBe(userData.email)
    expect(response.data.user).not.toHaveProperty("password")
  })

  test("POST /auth/register - should reject duplicate email", async () => {
    const userData = createTestUserData()

    const firstResponse = await api.post("/auth/register", userData)
    expect(firstResponse.status).toBe(201)

    const secondResponse = await api.post("/auth/register", userData)

    expect(secondResponse.status).toBe(400)
    expect(secondResponse.data).toHaveProperty("message")
  })

  test("POST /auth/login - should login existing user", async () => {
    const userData = createTestUserData()

    await api.post("/auth/register", userData)

    const response = await api.post("/auth/login", userData)

    expect(response.status).toBe(200)
    expect(response.data).toHaveProperty("user")
    expect(response.data).toHaveProperty("token")
    expect(response.data.user.email).toBe(userData.email)
  })

  test("POST /auth/login - should reject wrong password", async () => {
    const userData = createTestUserData()

    await api.post("/auth/register", userData)

    const response = await api.post("/auth/login", {
      email: userData.email,
      password: "WrongPassword123!",
    })

    expect(response.status).toBe(400)
    expect(response.data).toHaveProperty("message")
  })

  test("POST /auth/login - should reject unknown email", async () => {
    const response = await api.post("/auth/login", {
      email: `unknown_${Date.now()}@example.com`,
      password: "TestPassword123!",
    })

    expect(response.status).toBe(400)
    expect(response.data).toHaveProperty("message")
  })
})