const { Hike, HikeAnalysis, HikeWeather, ChecklistItem } = require("../models")
const { Op } = require("sequelize")

const { analyzeHike } = require("../services/hikeAnalysisService")
const { getWeatherForHike } = require("../services/weatherService")
const { resolveLocation } = require("../services/locationService")
const { generateChecklist } = require("../services/checklistService")

const allowedExperienceLevels = ["beginner", "intermediate", "advanced"]
const allowedStatuses = ["preparing", "started", "finished", "deleted"]

const defaultHikeAttributes = {
  exclude: ["createdAt", "updatedAt"],
}

const defaultAnalysisAttributes = {
  exclude: ["createdAt", "updatedAt"],
}

const defaultWeatherAttributes = {
  exclude: ["createdAt", "updatedAt"],
}

const defaultChecklistAttributes = {
  exclude: ["createdAt", "updatedAt"],
}

const validateHikeData = ({
  title,
  location,
  hikeStartDate,
  hikeEndDate,
  distanceKm,
  elevationGainM,
  durationHours,
  experienceLevel,
  status,
}) => {
  if (
    !title ||
    !location ||
    !hikeStartDate ||
    !hikeEndDate ||
    distanceKm === undefined ||
    elevationGainM === undefined ||
    durationHours === undefined
  ) {
    return "Required data haven't been provided"
  }

  if (Number(distanceKm) <= 0 || Number(durationHours) <= 0) {
    return "Distance and duration must be greater than 0"
  }

  if (Number(elevationGainM) < 0) {
    return "Elevation gain cannot be negative"
  }

  if (Number.isNaN(new Date(hikeStartDate).getTime())) {
    return "Invalid hike start date"
  }

  if (Number.isNaN(new Date(hikeEndDate).getTime())) {
    return "Invalid hike end date"
  }

  if (new Date(hikeEndDate) < new Date(hikeStartDate)) {
    return "Hike end date cannot be earlier than start date"
  }

  if (
    experienceLevel &&
    !allowedExperienceLevels.includes(experienceLevel)
  ) {
    return "Invalid experience level"
  }

  if (
    status &&
    !allowedStatuses.includes(status)
  ) {
    return "Invalid hike status"
  }

  return null
}

const formatHikeResponse = (hike) => {
  return {
    id: hike.id,
    userId: hike.userId,
    title: hike.title,
    location: hike.location,
    resolvedLocation: hike.resolvedLocation,
    country: hike.country,
    latitude: hike.latitude,
    longitude: hike.longitude,
    hikeStartDate: hike.hikeStartDate,
    hikeEndDate: hike.hikeEndDate,
    distanceKm: hike.distanceKm,
    elevationGainM: hike.elevationGainM,
    durationHours: hike.durationHours,
    experienceLevel: hike.experienceLevel,
    status: hike.status,
  }
}

const upsertHikeWeather = async (hike) => {
  const weatherData = await getWeatherForHike(hike)

  let weather = await HikeWeather.findOne({
    where: {
      hikeId: hike.id,
    },
  })

  if (!weather) {
    weather = await HikeWeather.create({
      hikeId: hike.id,
      temperature: weatherData.temperature,
      windSpeed: weatherData.windSpeed,
      precipitationProbability: weatherData.precipitationProbability,
      humidity: weatherData.humidity,
      condition: weatherData.condition,
      source: weatherData.source,
    })

    return weather
  }

  weather.temperature = weatherData.temperature
  weather.windSpeed = weatherData.windSpeed
  weather.precipitationProbability = weatherData.precipitationProbability
  weather.humidity = weatherData.humidity
  weather.condition = weatherData.condition
  weather.source = weatherData.source

  await weather.save()

  return weather
}

const safeUpsertHikeWeather = async (hike) => {
  try {
    return await upsertHikeWeather(hike)
  } catch (error) {
    console.error("Weather service error:", error.message)
    return null
  }
}

const upsertHikeAnalysis = async (hike, weather = null) => {
  const analysisResult = analyzeHike(hike, weather)

  let analysis = await HikeAnalysis.findOne({
    where: {
      hikeId: hike.id,
    },
  })

  if (!analysis) {
    analysis = await HikeAnalysis.create({
      hikeId: hike.id,
      difficulty: analysisResult.difficulty,
      riskLevel: analysisResult.riskLevel,
      warnings: analysisResult.warnings,
    })

    return analysis
  }

  analysis.difficulty = analysisResult.difficulty
  analysis.riskLevel = analysisResult.riskLevel
  analysis.warnings = analysisResult.warnings

  await analysis.save()

  return analysis
}

const upsertSystemChecklist = async (hike, weather = null, analysis = null) => {
  const checklistItems = generateChecklist(hike, weather, analysis)

  await ChecklistItem.destroy({
    where: {
      hikeId: hike.id,
      source: "system",
    },
  })

  if (checklistItems.length > 0) {
    await ChecklistItem.bulkCreate(
      checklistItems.map((item) => ({
        hikeId: hike.id,
        title: item.title,
        reason: item.reason,
        category: item.category,
        source: "system",
        isRequired: item.isRequired,
        isCompleted: false,
      }))
    )
  }

  const checklist = await ChecklistItem.findAll({
    where: {
      hikeId: hike.id,
    },
    attributes: defaultChecklistAttributes,
    order: [
      ["category", "ASC"],
      ["title", "ASC"],
    ],
  })

  return checklist
}

exports.newHike = async (req, res) => {
  try {
    const reqUserId = req.user.id

    const {
      title,
      location,
      hikeStartDate,
      hikeEndDate,
      distanceKm,
      elevationGainM,
      durationHours,
      experienceLevel,
    } = req.body

    const validationError = validateHikeData({
      title,
      location,
      hikeStartDate,
      hikeEndDate,
      distanceKm,
      elevationGainM,
      durationHours,
      experienceLevel,
    })

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      })
    }

    let resolvedLocation

    try {
      resolvedLocation = await resolveLocation(location)
    } catch (error) {
      return res.status(400).json({
        message: error.message,
      })
    }

    const hike = await Hike.create({
      userId: reqUserId,
      title,
      location,
      resolvedLocation: resolvedLocation.label,
      country: resolvedLocation.country,
      latitude: resolvedLocation.lat,
      longitude: resolvedLocation.lon,
      hikeStartDate,
      hikeEndDate,
      distanceKm,
      elevationGainM,
      durationHours,
      experienceLevel,
    })

    const weather = await safeUpsertHikeWeather(hike)
    const analysis = await upsertHikeAnalysis(hike, weather)
    const checklist = await upsertSystemChecklist(hike, weather, analysis)

    res.status(201).json({
      hike: formatHikeResponse(hike),
      weather,
      analysis,
      checklist,
    })
  } catch (error) {
    res.status(500).json({
      message: error.message,
    })
  }
}

exports.getHikeById = async (req, res) => {
  try {
    const reqUserId = req.user.id
    const { id } = req.params

    const hike = await Hike.findOne({
      where: {
        id,
        userId: reqUserId,
        status: {
          [Op.ne]: "deleted",
        },
      },
      attributes: defaultHikeAttributes,
      include: [
        {
          model: HikeAnalysis,
          attributes: defaultAnalysisAttributes,
        },
        {
          model: HikeWeather,
          attributes: defaultWeatherAttributes,
        },
        {
          model: ChecklistItem,
          attributes: defaultChecklistAttributes,
        },
      ],
      order: [
        [ChecklistItem, "category", "ASC"],
        [ChecklistItem, "title", "ASC"],
      ],
    })

    if (!hike) {
      return res.status(404).json({
        message: "Hike hasn't been found",
      })
    }

    res.status(200).json({
      hike,
    })
  } catch (error) {
    res.status(500).json({
      message: error.message,
    })
  }
}

exports.getAllMyHikes = async (req, res) => {
  try {
    const reqUserId = req.user.id

    const hikes = await Hike.findAll({
      where: {
        userId: reqUserId,
        status: {
          [Op.ne]: "deleted",
        },
      },
      attributes: defaultHikeAttributes,
      include: [
        {
          model: HikeAnalysis,
          attributes: defaultAnalysisAttributes,
        },
        {
          model: HikeWeather,
          attributes: defaultWeatherAttributes,
        },
        {
          model: ChecklistItem,
          attributes: defaultChecklistAttributes,
        },
      ],
      order: [
        ["hikeStartDate", "ASC"],
        [ChecklistItem, "category", "ASC"],
        [ChecklistItem, "title", "ASC"],
      ],
    })

    res.status(200).json({
      hikes,
    })
  } catch (error) {
    res.status(500).json({
      message: error.message,
    })
  }
}

exports.updateHikeById = async (req, res) => {
  try {
    const reqUserId = req.user.id
    const { id } = req.params

    const {
      title,
      location,
      hikeStartDate,
      hikeEndDate,
      distanceKm,
      elevationGainM,
      durationHours,
      experienceLevel,
      status,
    } = req.body

    const hike = await Hike.findOne({
      where: {
        id,
        userId: reqUserId,
        status: {
          [Op.ne]: "deleted",
        },
      },
    })

    if (!hike) {
      return res.status(404).json({
        message: "Hike hasn't been found",
      })
    }

    const validationError = validateHikeData({
      title,
      location,
      hikeStartDate,
      hikeEndDate,
      distanceKm,
      elevationGainM,
      durationHours,
      experienceLevel,
      status,
    })

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      })
    }

    let resolvedLocation

    try {
      resolvedLocation = await resolveLocation(location)
    } catch (error) {
      return res.status(400).json({
        message: error.message,
      })
    }

    hike.title = title
    hike.location = location
    hike.resolvedLocation = resolvedLocation.label
    hike.country = resolvedLocation.country
    hike.latitude = resolvedLocation.lat
    hike.longitude = resolvedLocation.lon
    hike.hikeStartDate = hikeStartDate
    hike.hikeEndDate = hikeEndDate
    hike.distanceKm = distanceKm
    hike.elevationGainM = elevationGainM
    hike.durationHours = durationHours
    hike.experienceLevel = experienceLevel

    if (status) {
      hike.status = status
    }

    await hike.save()

    const weather = await safeUpsertHikeWeather(hike)
    const analysis = await upsertHikeAnalysis(hike, weather)
    const checklist = await upsertSystemChecklist(hike, weather, analysis)

    res.status(200).json({
      hike: formatHikeResponse(hike),
      weather,
      analysis,
      checklist,
    })
  } catch (error) {
    res.status(500).json({
      message: error.message,
    })
  }
}

exports.deleteHike = async (req, res) => {
  try {
    const reqUserId = req.user.id
    const { id } = req.params

    const hike = await Hike.findOne({
      where: {
        id,
        userId: reqUserId,
        status: {
          [Op.ne]: "deleted",
        },
      },
    })

    if (!hike) {
      return res.status(404).json({
        message: "Hike hasn't been found",
      })
    }

    hike.status = "deleted"

    await hike.save()

    res.status(200).json({
      message: "Hike has been deleted",
    })
  } catch (error) {
    res.status(500).json({
      message: error.message,
    })
  }
}