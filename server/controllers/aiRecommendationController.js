const {
  Hike,
  HikeAnalysis,
  HikeWeather,
  ChecklistItem,
  AiRecommendation,
} = require("../models")

const { Op } = require("sequelize")
const { buildHikeAiContext } = require("../services/hikeAiContextService")
const { generateAiRecommendation } = require("../services/aiRecommendationService")

const isValidUUID = (value) => {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

  return typeof value === "string" && uuidRegex.test(value)
}

const defaultRecommendationAttributes = {
  exclude: ["updatedAt"],
}

const findUserHikeWithAiContext = async (hikeId, userId) => {
  return Hike.findOne({
    where: {
      id: hikeId,
      userId,
      status: {
        [Op.ne]: "deleted",
      },
    },
    include: [
      {
        model: HikeAnalysis,
      },
      {
        model: HikeWeather,
      },
      {
        model: ChecklistItem,
      },
    ],
    order: [
      [ChecklistItem, "category", "ASC"],
      [ChecklistItem, "title", "ASC"],
    ],
  })
}

exports.generateRecommendation = async (req, res) => {
  try {
    const userId = req.user.id
    const { hikeId } = req.params

    if (!isValidUUID(hikeId)) {
      return res.status(400).json({
        message: "Invalid hike id",
      })
    }

    const hike = await findUserHikeWithAiContext(hikeId, userId)

    if (!hike) {
      return res.status(404).json({
        message: "Hike hasn't been found",
      })
    }

    const context = buildHikeAiContext(hike)
    const aiResult = await generateAiRecommendation(context)

    const recommendation = await AiRecommendation.create({
      hikeId: hike.id,
      content: aiResult.content,
      model: aiResult.model,
      promptVersion: aiResult.promptVersion,
    })

    res.status(201).json({
      recommendation,
    })
  } catch (error) {
    res.status(500).json({
      message: error.message,
    })
  }
}

exports.getRecommendationsByHikeId = async (req, res) => {
  try {
    const userId = req.user.id
    const { hikeId } = req.params

    if (!isValidUUID(hikeId)) {
      return res.status(400).json({
        message: "Invalid hike id",
      })
    }

    const hike = await Hike.findOne({
      where: {
        id: hikeId,
        userId,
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

    const recommendations = await AiRecommendation.findAll({
      where: {
        hikeId,
      },
      attributes: defaultRecommendationAttributes,
      order: [["createdAt", "DESC"]],
    })

    res.status(200).json({
      recommendations,
    })
  } catch (error) {
    res.status(500).json({
      message: error.message,
    })
  }
}

exports.getLatestRecommendationByHikeId = async (req, res) => {
  try {
    const userId = req.user.id
    const { hikeId } = req.params

    if (!isValidUUID(hikeId)) {
      return res.status(400).json({
        message: "Invalid hike id",
      })
    }

    const hike = await Hike.findOne({
      where: {
        id: hikeId,
        userId,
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

    const recommendation = await AiRecommendation.findOne({
      where: {
        hikeId,
      },
      attributes: defaultRecommendationAttributes,
      order: [["createdAt", "DESC"]],
    })

    if (!recommendation) {
      return res.status(404).json({
        message: "AI recommendation hasn't been found",
      })
    }

    res.status(200).json({
      recommendation,
    })
  } catch (error) {
    res.status(500).json({
      message: error.message,
    })
  }
}