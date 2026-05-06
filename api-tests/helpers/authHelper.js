const api = require("../config/api")

function createTestUserData() {
  return {
    email: `test_${Date.now()}_${Math.floor(Math.random() * 10000)}@example.com`,
    password: "TestPassword123!",
  }
}

async function registerAndLoginUser() {
  const userData = createTestUserData()

  const registerResponse = await api.post("/auth/register", userData)

  if (registerResponse.status !== 201) {
    throw new Error(`Failed to register test user: ${JSON.stringify(registerResponse.data)}`)
  }

  const loginResponse = await api.post("/auth/login", userData)

  if (loginResponse.status !== 200) {
    throw new Error(`Failed to login test user: ${JSON.stringify(loginResponse.data)}`)
  }

  return {
    user: loginResponse.data.user,
    token: loginResponse.data.token,
    credentials: userData,
  }
}

module.exports = {
  createTestUserData,
  registerAndLoginUser,
}