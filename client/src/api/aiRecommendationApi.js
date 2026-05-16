import axiosClient from "./axiosClient"

export const getAiRecommendationByHikeId = async (hikeId) => {
  const response = await axiosClient.get(
    `/hikes/${hikeId}/ai-recommendations/latest`
  )

  return response.data
}

export const generateAiRecommendation = async (hikeId) => {
  const response = await axiosClient.post(
    `/hikes/${hikeId}/ai-recommendation`
  )

  return response.data
}