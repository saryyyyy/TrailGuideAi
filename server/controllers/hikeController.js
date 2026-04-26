const Hike = require("../models/hike")
const { Op } = require("sequelize");

const HikeAnalysis = require("../models/hikeAnalysis")
const { analyzeHike } = require("../services/hikeAnalysisService")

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

    if (
      !reqUserId ||
      !title ||
      !location ||
      !hikeStartDate ||
      !hikeEndDate ||
      distanceKm === undefined ||
      elevationGainM === undefined ||
      durationHours === undefined
    ) {
      return res.status(400).json({
        message: "Required data haven't been provided",
      })
    }

    if (distanceKm <= 0 || durationHours <= 0) {
      return res.status(400).json({
        message: "Distance and duration must be greater than 0",
      })
    }

    if (elevationGainM < 0) {
      return res.status(400).json({
        message: "Elevation gain cannot be negative",
      })
    }

    if (new Date(hikeEndDate) < new Date(hikeStartDate)) {
      return res.status(400).json({
        message: "Hike end date cannot be earlier than start date",
      })
    }

    const allowedExperienceLevels = ["beginner", "intermediate", "advanced"]

    if (
      experienceLevel &&
      !allowedExperienceLevels.includes(experienceLevel)
    ) {
      return res.status(400).json({
        message: "Invalid experience level",
      })
    }

    const hike = await Hike.create({
      userId: reqUserId,
      title,
      location,
      hikeStartDate,
      hikeEndDate,
      distanceKm,
      elevationGainM,
      durationHours,
      experienceLevel,
    })

    const analysisResult = analyzeHike(hike)

    const analysis = await HikeAnalysis.create({
    hikeId: hike.id,
    difficulty: analysisResult.difficulty,
    riskLevel: analysisResult.riskLevel,
    warnings: analysisResult.warnings,
    })

    res.status(201).json({
    hike: {
        id: hike.id,
        userId: hike.userId,
        title: hike.title,
        location: hike.location,
        hikeStartDate: hike.hikeStartDate,
        hikeEndDate: hike.hikeEndDate,
        distanceKm: hike.distanceKm,
        elevationGainM: hike.elevationGainM,
        durationHours: hike.durationHours,
        experienceLevel: hike.experienceLevel,
        status: hike.status,
    },
    analysis,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

exports.getHikeById = async (req, res) => {
    try{
        const reqUserId = req.user.id
        const { id } = req.params
        const hike = await Hike.findOne({
            where: {
                id,
                userId: reqUserId,
                status: { [Op.ne]: "deleted" },
            },
            attributes: {
                exclude: ["createdAt", "updatedAt"],
            },
            include: [
                {
                model: HikeAnalysis,
                attributes: {
                    exclude: ["createdAt", "updatedAt"],
                },
                },
            ],
            })
        if(!hike){
            return res.status(404).json({message: "Hike hasn't been found"})
        }

        res.status(200).json({
        hike
    })
        
    }catch(e){
        res.status(500).json({ message: e.message })
    }
}

exports.getAllMyHikes = async (req, res) => {
    try{

        const reqUserId = req.user.id
        const hikes = await Hike.findAll({
            where: {
                userId: reqUserId, 
                status: {[Op.ne]:  "deleted"}

            },
            attributes:{
                exclude:["createdAt", "updatedAt"]
            }
        })

        res.status(200).json({
            hikes
    })

    }catch(e){
        res.status(500).json({ message: e.message })
    }

}

exports.updateHikeById = async (req, res) => {
    try{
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
      status
    } = req.body
    
    const reqUserId = req.user.id
    const hike = await Hike.findOne({
    where: {
        id,
        userId: reqUserId,
        status: { [Op.ne]: "deleted" }
    },
    attributes: {
        exclude: ["createdAt", "updatedAt"],
    },
    })
    if(!hike){
        return res.status(404).json({message: "Hike hasn't been found"})
    }

    if (
      !title ||
      !location ||
      !hikeStartDate ||
      !hikeEndDate ||
      distanceKm === undefined ||
      elevationGainM === undefined ||
      durationHours === undefined
    ) {
      return res.status(400).json({
        message: "Required data haven't been provided",
      })
    }

    if (distanceKm <= 0 || durationHours <= 0) {
      return res.status(400).json({
        message: "Distance and duration must be greater than 0",
      })
    }

    if (elevationGainM < 0) {
      return res.status(400).json({
        message: "Elevation gain cannot be negative",
      })
    }

    if (new Date(hikeEndDate) < new Date(hikeStartDate)) {
      return res.status(400).json({
        message: "Hike end date cannot be earlier than start date",
      })
    }

    const allowedExperienceLevels = ["beginner", "intermediate", "advanced"]
    const allowedStatuses = ["preparing", "started", "finished", "deleted"]


    if (
      experienceLevel &&
      !allowedExperienceLevels.includes(experienceLevel)
    ) {
      return res.status(400).json({
        message: "Invalid experience level",
      })
    }

    if (
      status &&
      !allowedStatuses.includes(status)
    ) {
      return res.status(400).json({
        message: "Invalid hike status",
      })
    }

    hike.title = title;
    hike.location  = location
    hike.hikeStartDate  = hikeStartDate
    hike.hikeEndDate  = hikeEndDate
    hike.distanceKm  = distanceKm
    hike.elevationGainM  = elevationGainM
    hike.durationHours  = durationHours
    hike.experienceLevel  = experienceLevel
    if (status) {
        hike.status = status
    }

    await hike.save()

    res.status(200).json({
    hike
})

    }catch(e){
        res.status(500).json({ message: e.message })
    }
    
}


exports.deleteHike = async (req, res) => {
    try{
        const { id } = req.params
        const reqUserId = req.user.id
        const hike = await Hike.findOne({where:{
            userId: reqUserId,
            id: id,
            status: { [Op.ne]: "deleted" },
        }})

        if(!hike){
            return res.status(404).json({message: "Hike hasn't been found"})
        }
        hike.status = "deleted"
        await hike.save()
        res.status(200).json({
            message: "Hike has been deleted"
        })
    }catch(e){
        res.status(500).json({ message: e.message })
    }
    
}