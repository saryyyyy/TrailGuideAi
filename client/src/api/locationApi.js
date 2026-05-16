import axiosClient from "./axiosClient"

export const searchLocations = async (query) => {
  const response = await axiosClient.get("/locations/search", {
    params: {
      query,
    },
  })

  return response.data
}