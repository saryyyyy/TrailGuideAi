import axiosClient from "./axiosClient"

export const registerUser = async (data) => {
  const response = await axiosClient.post("/auth/register", data)
  return response.data
}

export const loginUser = async (data) => {
  const response = await axiosClient.post("/auth/login", data)
  return response.data
}

export const googleLogin = async (credential) => {
  const response = await axiosClient.post("/auth/google", {
    credential,
  })

  return response.data
}

export const verifyEmail = async (data) => {
  const response = await axiosClient.post("/auth/verify-email", data)
  return response.data
}

export const resendVerificationCode = async (data) => {
  const response = await axiosClient.post(
    "/auth/resend-verification-code",
    data
  )

  return response.data
}

export const getProfile = async () => {
  const response = await axiosClient.get("/profile")
  return response.data
}