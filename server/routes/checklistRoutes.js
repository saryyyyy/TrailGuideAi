const express = require("express")
const router = express.Router()

const authMiddleware = require("../middleware/authMiddleware")
const checklistController = require("../controllers/checklistController")

router.get(
  "/hikes/:hikeId/checklist",
  authMiddleware,
  checklistController.getChecklistByHikeId
)

router.post(
  "/hikes/:hikeId/checklist",
  authMiddleware,
  checklistController.addChecklistItem
)

router.patch(
  "/checklist/:itemId",
  authMiddleware,
  checklistController.updateChecklistItem
)

router.delete(
  "/checklist/:itemId",
  authMiddleware,
  checklistController.deleteChecklistItem
)

module.exports = router