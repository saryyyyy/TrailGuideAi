const express = require("express")
const router = express.Router()

const authMiddleware = require("../middleware/authMiddleware")
const aiRecommendationController = require("../controllers/aiRecommendationController")

router.post(
  "/hikes/:hikeId/ai-recommendation",
  authMiddleware,
  aiRecommendationController.generateRecommendation
)

router.get(
  "/hikes/:hikeId/ai-recommendations",
  authMiddleware,
  aiRecommendationController.getRecommendationsByHikeId
)

router.get(
  "/hikes/:hikeId/ai-recommendations/latest",
  authMiddleware,
  aiRecommendationController.getLatestRecommendationByHikeId
)

module.exports = router