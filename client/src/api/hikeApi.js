import axiosClient from "./axiosClient"

export const getMyHikes = async () => {
  const response = await axiosClient.get("/hikes")
  return response.data
}

export const getHikeById = async (id) => {
  const response = await axiosClient.get(`/hikes/${id}`)
  return response.data
}

export const createHike = async (data) => {
  const response = await axiosClient.post("/hikes", data)
  return response.data
}

export const updateHike = async (id, data) => {
  const response = await axiosClient.put(`/hikes/${id}`, data)
  return response.data
}

export const deleteHike = async (id) => {
  const response = await axiosClient.delete(`/hikes/${id}`)
  return response.data
}