const API_URL = "http://localhost:5000/api"

export const registerUser = async (email, password) => {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  return res.json()
}

export const loginUser = async (email, password) => {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  return await res.json()
}

export const getProfile = async (token) => {
  const res = await fetch(`${API_URL}/profile`, {
    headers: {
      "Authorization": `Bearer ${token}`
    }
  })
  return res.json()
}