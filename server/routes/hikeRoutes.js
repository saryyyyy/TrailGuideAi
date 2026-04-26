const express = require("express")
const router = express.Router()
const authMiddleware = require("../middleware/authMiddleware")


const hikeController = require("../controllers/hikeController")

router.post("/hikes", authMiddleware, hikeController.newHike)
router.get("/hikes/:id", authMiddleware, hikeController.getHikeById)
router.get("/hikes/", authMiddleware, hikeController.getAllMyHikes)
router.put("/hikes/:id", authMiddleware, hikeController.updateHikeById)
router.delete("/hikes/:id", authMiddleware, hikeController.deleteHike)







module.exports = router