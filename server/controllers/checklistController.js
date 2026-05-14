const { Hike, ChecklistItem } = require("../models")
const { Op } = require("sequelize")

const isValidUUID = (value) => {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

  return typeof value === "string" && uuidRegex.test(value)
}

const allowedCategories = [
  "basic",
  "weather",
  "safety",
  "navigation",
  "food",
  "clothing",
  "custom",
]

const defaultChecklistAttributes = {
  exclude: ["createdAt", "updatedAt"],
}

const findUserHikeById = async (hikeId, userId) => {
  return Hike.findOne({
    where: {
      id: hikeId,
      userId,
      status: {
        [Op.ne]: "deleted",
      },
    },
  })
}

const findUserChecklistItemById = async (itemId, userId) => {
  return ChecklistItem.findOne({
    where: {
      id: itemId,
    },
    include: [
      {
        model: Hike,
        where: {
          userId,
          status: {
            [Op.ne]: "deleted",
          },
        },
        attributes: [],
      },
    ],
  })
}

exports.getChecklistByHikeId = async (req, res) => {
  try {
    const userId = req.user.id
    const { hikeId } = req.params

    if (!isValidUUID(hikeId)) {
      return res.status(400).json({
        message: "Invalid hike id",
      })
    }

    const hike = await findUserHikeById(hikeId, userId)

    if (!hike) {
      return res.status(404).json({
        message: "Hike hasn't been found",
      })
    }

    const checklist = await ChecklistItem.findAll({
      where: {
        hikeId,
      },
      attributes: defaultChecklistAttributes,
      order: [
        ["category", "ASC"],
        ["source", "ASC"],
        ["title", "ASC"],
      ],
    })

    res.status(200).json({
      checklist,
    })
  } catch (error) {
    res.status(500).json({
      message: error.message,
    })
  }
}

exports.addChecklistItem = async (req, res) => {
  try {
    const userId = req.user.id
    const { hikeId } = req.params

    if (!isValidUUID(hikeId)) {
      return res.status(400).json({
        message: "Invalid hike id",
      })
    }

    const {
      title,
      reason,
      category,
      isRequired,
    } = req.body

    const hike = await findUserHikeById(hikeId, userId)

    if (!hike) {
      return res.status(404).json({
        message: "Hike hasn't been found",
      })
    }

    if (!title || !title.trim()) {
      return res.status(400).json({
        message: "Checklist item title is required",
      })
    }

    if (category && !allowedCategories.includes(category)) {
      return res.status(400).json({
        message: "Invalid checklist category",
      })
    }

    const checklistItem = await ChecklistItem.create({
      hikeId,
      title: title.trim(),
      reason: reason || null,
      category: category || "custom",
      source: "user",
      isRequired: isRequired !== undefined ? Boolean(isRequired) : true,
      isCompleted: false,
    })

    res.status(201).json({
      checklistItem,
    })
  } catch (error) {
    res.status(500).json({
      message: error.message,
    })
  }
}

exports.updateChecklistItem = async (req, res) => {
  try {
    const userId = req.user.id
    const { itemId } = req.params

    if (!isValidUUID(itemId)) {
      return res.status(400).json({
        message: "Invalid checklist item id",
      })
    }

    const {
      title,
      reason,
      category,
      isRequired,
      isCompleted,
    } = req.body

    const checklistItem = await findUserChecklistItemById(itemId, userId)

    if (!checklistItem) {
      return res.status(404).json({
        message: "Checklist item hasn't been found",
      })
    }

    if (title !== undefined) {
      if (!title || !title.trim()) {
        return res.status(400).json({
          message: "Checklist item title cannot be empty",
        })
      }

      checklistItem.title = title.trim()
    }

    if (reason !== undefined) {
      checklistItem.reason = reason || null
    }

    if (category !== undefined) {
      if (!allowedCategories.includes(category)) {
        return res.status(400).json({
          message: "Invalid checklist category",
        })
      }

      checklistItem.category = category
    }

    if (isRequired !== undefined) {
      checklistItem.isRequired = Boolean(isRequired)
    }

    if (isCompleted !== undefined) {
      checklistItem.isCompleted = Boolean(isCompleted)
    }

    await checklistItem.save()

    res.status(200).json({
      checklistItem,
    })
  } catch (error) {
    res.status(500).json({
      message: error.message,
    })
  }
}

exports.deleteChecklistItem = async (req, res) => {
  try {
    const userId = req.user.id
    const { itemId } = req.params

    if (!isValidUUID(itemId)) {
      return res.status(400).json({
        message: "Invalid checklist item id",
      })
    }

    const checklistItem = await findUserChecklistItemById(itemId, userId)

    if (!checklistItem) {
      return res.status(404).json({
        message: "Checklist item hasn't been found",
      })
    }

    await checklistItem.destroy()

    res.status(200).json({
      message: "Checklist item has been deleted",
    })
  } catch (error) {
    res.status(500).json({
      message: error.message,
    })
  }
}