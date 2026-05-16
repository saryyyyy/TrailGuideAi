export const buildHikePayload = (hike, overrides = {}) => {
  return {
    title: hike.title,
    location: hike.location,
    hikeStartDate: hike.hikeStartDate,
    hikeEndDate: hike.hikeEndDate,
    distanceKm: Number(hike.distanceKm),
    elevationGainM: Number(hike.elevationGainM),
    durationHours: Number(hike.durationHours),
    experienceLevel: hike.experienceLevel,
    status: hike.status,
    ...overrides,
  }
}