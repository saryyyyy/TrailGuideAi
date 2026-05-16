import axiosClient from "./axiosClient"

export const getChecklistByHikeId = async (hikeId) => {
  const response = await axiosClient.get(`/hikes/${hikeId}/checklist`)
  return response.data
}

export const createChecklistItem = async (hikeId, data) => {
  const response = await axiosClient.post(`/hikes/${hikeId}/checklist`, data)
  return response.data
}

export const updateChecklistItem = async (itemId, data) => {
  const response = await axiosClient.patch(`/checklist/${itemId}`, data)
  return response.data
}

export const deleteChecklistItem = async (itemId) => {
  const response = await axiosClient.delete(`/checklist/${itemId}`)
  return response.data
}